import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Types } from 'mongoose';
import { put, del } from '@vercel/blob';
import { BLOB_READ_WRITE_TOKEN } from '$app/env/private';

import { requireLogin } from '#lib/auth.ts';
import { CareLog } from '#lib/server/models/careLog.ts';
import { Plant } from '#lib/server/models/plant.ts';

const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024;
const IMAGE_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function hasValidImageSignature(file: File) {
	const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

	switch (file.type) {
		case 'image/jpeg':
			return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;

		case 'image/png':
			return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
				(byte, index) => header[index] === byte
			);

		case 'image/webp':
			return (
				header.length >= 12 &&
				String.fromCharCode(...header.subarray(0, 4)) === 'RIFF' &&
				String.fromCharCode(...header.subarray(8, 12)) === 'WEBP'
			);

		default:
			return false;
	}
}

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

		if (!schedule || (plant.snoozedUntil && plant.snoozedUntil > now)) {
			return [];
		}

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

	const currentPlant = queue[0];

	// Find the most recent watering entry with a progress photo.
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

		// Validate the optional progress photo.
		const photoEntry = form.get('progressPhoto');
		const photo = photoEntry instanceof File && photoEntry.size > 0
			? photoEntry
			: null;

		if (typeof photoEntry === 'string' && photoEntry !== '') {
			return fail(400, { error: 'Choose a valid progress photo.' });
		}

		let progressPhotoUrl = '';

		if (photo) {
			if (photo.size > MAX_IMAGE_SIZE_BYTES) {
				return fail(400, { error: 'Progress photos must be 4 MB or smaller.' });
			}

			if (!IMAGE_CONTENT_TYPES.has(photo.type) || !(await hasValidImageSignature(photo))) {
				return fail(400, { error: 'Choose a valid JPG, PNG, or WebP image.' });
			}

			if (!BLOB_READ_WRITE_TOKEN) {
				return fail(500, { error: 'Photo uploads are not configured on the server.' });
			}

			try {
				const blob = await put(`plants/progress/${crypto.randomUUID()}`, photo, {
					access: 'public',
					contentType: photo.type,
					token: BLOB_READ_WRITE_TOKEN
				});

				progressPhotoUrl = blob.url;
			} catch (error) {
				console.error('Progress photo upload failed.', error);

				return fail(502, {
					error: 'Photo upload failed. Please try again or water without a photo.'
				});
			}
		}

		// Update the watering schedule.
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
			// Remove the new photo if the watering task was already updated.
			if (progressPhotoUrl && BLOB_READ_WRITE_TOKEN) {
				try {
					await del(progressPhotoUrl, { token: BLOB_READ_WRITE_TOKEN });
				} catch (error) {
					console.error('Could not remove unused progress photo.', error);
				}
			}

			return fail(409, { error: 'That plant was updated already. Refresh and try again.' });
		}

		// Record the watering event and its optional photo.
		await CareLog.create({
			userId: user.id,
			plantId: updated._id,
			actionType: 'watered',
			completedAt: now,
			progressPhotoUrl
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