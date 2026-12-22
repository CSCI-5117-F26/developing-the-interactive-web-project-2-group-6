import { TZDate } from '@date-fns/tz';
import { UserSettings } from '#lib/server/models/userSettings.ts';
import { DEFAULT_SETTINGS } from '#lib/settings.ts';

export function addCareDays(date: Date, days: number, timezone: string) {
	const localDate = new TZDate(date, timezone);
	localDate.setDate(localDate.getDate() + days);

	return new Date(localDate.getTime());
}

export async function getCareDay(userId: string) {
	const settings = await UserSettings.findOne({ userId }).lean();
	const timezone = settings?.timezone || DEFAULT_SETTINGS.timezone;

	const now = new Date();
	const localStart = new TZDate(now, timezone);
	localStart.setHours(0, 0, 0, 0);

	const start = new Date(localStart.getTime());
	const nextStart = addCareDays(start, 1, timezone);

	return { now, start, nextStart, timezone };
}