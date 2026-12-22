import { error, json, type RequestHandler } from '@sveltejs/kit';
import { CRON_SECRET, VAPID_PRIVATE_KEY, VAPID_SUBJECT } from '$app/env/private';
import { VAPID_PUBLIC_KEY } from '$app/env/public';
import { z } from 'zod';
import * as push from 'web-push';
import { Device } from '#lib/server/models/device.ts';
import { UserSettings } from '#lib/server/models/userSettings.ts';
import { Plant } from '#lib/server/models/plant.ts';

const options = z.strictObject({ test: z.literal(true).optional() });

function reminder(names: string[], day: string, test = false) {
	const title = test
		? 'Rootine - Test reminder'
		: 'Rootine - Watering reminder (' + names.length + ')';
	let body = names.join(', ');
	if (body.length > 200) {
		body = names.slice(0, 3).join(', ') + '...';
	}
	return JSON.stringify({ title, body, tag: test ? 'test-' + Date.now() : 'watering-' + day });
}

export const POST: RequestHandler = async ({ request }) => {
	if (!CRON_SECRET || request.headers.get('authorization') !== 'Bearer ' + CRON_SECRET) error(401);
	if (!VAPID_PRIVATE_KEY || !VAPID_PUBLIC_KEY || !VAPID_SUBJECT)
		error(503, 'Missing push configuration');
	const vapidDetails = {
		subject: VAPID_SUBJECT,
		publicKey: VAPID_PUBLIC_KEY,
		privateKey: VAPID_PRIVATE_KEY
	};
	const input = options.safeParse(request.body ? await request.json().catch(() => null) : {});
	if (!input.success) error(400, 'Expected {} or {"test":true}');
	const test = input.data.test;

	const now = new Date();
	const timezone = 'America/Chicago';
	const day = now.toLocaleDateString('sv-SE', { timeZone: timezone });
	const dueDate = {
		$dateToString: { date: '$wateringSchedule.nextWateringAt', timezone, format: '%Y-%m-%d' }
	};
	const devices = await Device.find(test ? {} : { lastDay: { $ne: day } }).lean();
	const users = [...new Set(devices.map((device) => device.userId))];
	const disabled = await UserSettings.distinct('userId', {
		notificationsEnabled: false,
		userId: { $in: users }
	});
	const counts = { accepted: 0, expired: 0, failed: 0 };
	const eligible = { userId: { $in: users, $nin: disabled } };
	const groups = await Plant.aggregate<{ _id: string; names: string[] }>([
		{
			$match: test
				? eligible
				: {
						...eligible,
						$expr: { $lte: [dueDate, day] },
						$or: [{ snoozedUntil: null }, { snoozedUntil: { $lte: now } }]
					}
		},
		test ? { $sample: { size: 1 } } : { $sort: { name: 1 } },
		{ $group: { _id: '$userId', names: { $push: '$name' } } }
	]);
	const reminders = new Map(groups.map((group) => [group._id, reminder(group.names, day, test)]));
	for (const { _id, userId, endpoint, keys } of devices) {
		const payload = reminders.get(userId);
		if (!payload || !keys) continue;
		// Test runs leave the normal daily delivery claim untouched.
		if (!test) {
			const claim = await Device.updateOne(
				{ _id, userId, lastDay: { $ne: day } },
				{ $set: { lastDay: day } }
			);
			if (!claim.modifiedCount) continue;
		}
		try {
			await push.sendNotification({ endpoint, keys }, payload, {
				vapidDetails,
				timeout: 8000,
				TTL: 12 * 60 * 60
			});
			counts.accepted++;
		} catch (e) {
			const sent = test ? { _id, userId } : { _id, userId, lastDay: day };
			if (e instanceof push.WebPushError && (e.statusCode === 404 || e.statusCode === 410)) {
				await Device.deleteOne(sent);
				counts.expired++;
			} else {
				if (!test) await Device.updateOne(sent, { $unset: { lastDay: 1 } });
				counts.failed++;
			}
		}
	}
	return json(counts, { status: counts.failed ? 503 : 200 });
};
