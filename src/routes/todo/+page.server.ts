import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Types } from 'mongoose';
import { requireLogin } from '../../lib/auth';
import { CareLog } from '../../lib/server/models/careLog';
import { Plant } from '../../lib/server/models/plant';

function getDayBounds(date: Date) {
	const start = new Date(date);
	start.setHours(0, 0, 0, 0);
	const nextStart = new Date(start);
	nextStart.setDate(nextStart.getDate() + 1);
	return { start, nextStart };
}

function formatDate(date: Date | null) {
	return date
		? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
		: 'Not watered yet';
}

export const load: PageServerLoad = async () => {
	const user = requireLogin();
	const now = new Date();
	const { start, nextStart } = getDayBounds(now);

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
		if (!schedule || (plant.snoozedUntil && plant.snoozedUntil > now)) return [];

		return [
			{
				id: plant._id.toString(),
				name: plant.name,
				frequencyDays: schedule.frequencyDays,
				lastWatered: formatDate(schedule.lastWateredAt ?? null),
				imageUrl: plant.imageUrl
			}
		];
	});

	return {
		queue,
		remainingCount: todayPlants.length,
		completedCount: wateredPlantIds.size,
		totalTasks: taskIds.size
	};
};

export const actions: Actions = {
	water: async ({ request }) => {
		const user = requireLogin();
		const form = await request.formData();
		const plantId = form.get('plantId');

		if (typeof plantId !== 'string' || !Types.ObjectId.isValid(plantId)) {
			return fail(400, { error: 'Choose a valid plant to water.' });
		}

		const now = new Date();
		const { nextStart } = getDayBounds(now);
		const eligibleFilter = {
			_id: plantId,
			userId: user.id,
			'wateringSchedule.nextWateringAt': { $lt: nextStart },
			$or: [{ snoozedUntil: null }, { snoozedUntil: { $lte: now } }]
		};
		const plant = await Plant.findOne(eligibleFilter).lean();

		if (!plant) {
			return fail(409, { error: 'That plant is no longer due for watering.' });
		}

		const schedule = plant.wateringSchedule;
		if (!schedule) {
			return fail(409, { error: 'That plant has no watering schedule.' });
		}

		const nextWateringAt = new Date(now);
		nextWateringAt.setDate(nextWateringAt.getDate() + schedule.frequencyDays);
		const updated = await Plant.findOneAndUpdate(
			{
				...eligibleFilter,
				'wateringSchedule.nextWateringAt': schedule.nextWateringAt
			},
			{
				$set: {
					'wateringSchedule.lastWateredAt': now,
					'wateringSchedule.nextWateringAt': nextWateringAt,
					snoozedUntil: null
				}
			},
			{ new: true }
		);

		if (!updated) {
			return fail(409, { error: 'That plant was updated already. Refresh and try again.' });
		}

		await CareLog.create({
			userId: user.id,
			plantId: updated._id,
			actionType: 'watered',
			completedAt: now
		});

		redirect(303, '/todo');
	},

	skip: async ({ request }) => {
		const user = requireLogin();
		const form = await request.formData();
		const plantId = form.get('plantId');

		if (typeof plantId !== 'string' || !Types.ObjectId.isValid(plantId)) {
			return fail(400, { error: 'Choose a valid plant to skip.' });
		}

		const now = new Date();
		const { nextStart } = getDayBounds(now);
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
