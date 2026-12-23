import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Types } from 'mongoose';

import { requireLogin } from '#lib/auth.ts';
import { CareLog } from '#lib/server/models/careLog.ts';
import { Plant } from '#lib/server/models/plant.ts';
import { getCareDay } from '#lib/server/careDates.ts';
import { waterPlant } from '#lib/server/watering.ts';

function formatDate(date: Date | null, timezone: string) {
	return date
		? date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			timeZone: timezone
		})
		: 'Not watered yet';
}

export const load: PageServerLoad = async () => {
	const user = requireLogin();
	const { now, start, nextStart, timezone } = await getCareDay(user.id);

	const [todayPlants, todayLogs] = await Promise.all([
		Plant.find({
			userId: user.id,
			'wateringSchedule.nextWateringAt': { $lt: nextStart }
		})
			.sort({ 'wateringSchedule.nextWateringAt': 1 })
			.lean(),

		CareLog.find({
			userId: user.id,
			completedAt: { $gte: start, $lt: nextStart },
			actionType: { $in: ['watered', 'skipped'] }
		})
			.select('plantId actionType')
			.lean()
	]);

	const taskIds = new Set(todayPlants.map((plant) => plant._id.toString()));
	const wateredPlantIds = new Set<string>();

	for (const log of todayLogs) {
		const plantId = log.plantId.toString();
		taskIds.add(plantId);

		if (log.actionType === 'watered') wateredPlantIds.add(plantId);
	}

	const queue = todayPlants.flatMap((plant) => {
		const schedule = plant.wateringSchedule;

		if (!schedule || (plant.snoozedUntil && plant.snoozedUntil > now)) {
			return [];
		}

		return [
			{
				id: plant._id.toString(),
				name: plant.name,
				frequencyDays: schedule.frequencyDays,
				lastWatered: formatDate(schedule.lastWateredAt ?? null, timezone),
				imageUrl: plant.imageUrl
			}
		];
	});

	const currentPlant = queue[0];

	const latestPhoto = currentPlant
		? await CareLog.findOne({
			userId: user.id,
			plantId: currentPlant.id,
			actionType: 'watered',
			progressPhotoUrl: { $type: 'string', $ne: '' }
		})
			.sort({ completedAt: -1, _id: -1 })
			.select('progressPhotoUrl')
			.lean()
		: null;

	return {
		queue,
		referenceUrl: latestPhoto?.progressPhotoUrl || currentPlant?.imageUrl || '',
		remainingCount: todayPlants.length,
		completedCount: wateredPlantIds.size,
		totalTasks: taskIds.size
	};
};

export const actions: Actions = {
	water: async ({ request }) => {
		const user = requireLogin();
		const form = await request.formData();

		const failure = await waterPlant(
			user.id,
			form.get('plantId'),
			form.get('progressPhoto')
		);

		if (failure) return failure;

		redirect(303, '/todo');
	},

	skip: async ({ request }) => {
		const user = requireLogin();
		const form = await request.formData();
		const plantId = form.get('plantId');

		if (typeof plantId !== 'string' || !Types.ObjectId.isValid(plantId)) {
			return fail(400, { error: 'Choose a valid plant to skip.' });
		}

		const { now, nextStart } = await getCareDay(user.id);

		const eligibleFilter = {
			_id: plantId,
			userId: user.id,
			'wateringSchedule.nextWateringAt': { $lt: nextStart },
			$or: [{ snoozedUntil: null }, { snoozedUntil: { $lte: now } }]
		};

		const updated = await Plant.findOneAndUpdate(
			eligibleFilter,
			{ $set: { snoozedUntil: nextStart } },
			{ new: true }
		);

		if (!updated) {
			return fail(409, { error: 'That plant is no longer available to skip.' });
		}

		await CareLog.create({
			userId: user.id,
			plantId: updated._id,
			actionType: 'skipped',
			completedAt: now
		});

		redirect(303, '/todo');
	}
};