import { error, json, type RequestHandler } from '@sveltejs/kit';
import { Device } from '#lib/server/models/device.ts';
import { UserSettings } from '#lib/server/models/userSettings.ts';

const PUSH_HOSTS = [
	'fcm.googleapis.com',
	'updates.push.services.mozilla.com',
	'push.apple.com',
	'notify.windows.com'
];

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function validEndpoint(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	const u = URL.parse(value);
	if (!u || u.protocol !== 'https:') return false;
	return PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith('.' + h));
}

export const POST: RequestHandler = async ({ locals, request }) => {
	if (!locals.user) error(401);
	const userId = locals.user.id;
	const input: unknown = await request.json().catch(() => null);
	if (!isObject(input) || !validEndpoint(input.endpoint)) error(400);
	const { endpoint, keys, action } = input;
	if (action === 'status') {
		const device = await Device.exists({ userId, endpoint });
		const disabled = await UserSettings.exists({ userId, notificationsEnabled: false });
		return json({ enabled: !!device && !disabled });
	}
	if (action === 'disable') {
		await Device.deleteOne({ userId, endpoint });
	} else if (action === 'enable') {
		if (
			!isObject(keys) ||
			typeof keys.p256dh !== 'string' ||
			typeof keys.auth !== 'string' ||
			!keys.p256dh ||
			!keys.auth
		)
			error(400);
		await Device.updateOne(
			{ endpoint },
			{ $set: { userId, keys: { auth: keys.auth, p256dh: keys.p256dh } } },
			{ upsert: true }
		);
	} else error(400);
	const enabled = action === 'enable' || !!(await Device.exists({ userId }));
	await UserSettings.updateOne(
		{ userId },
		{ $set: { notificationsEnabled: enabled } },
		{ upsert: true }
	);
	return json({ enabled: action === 'enable' });
};
