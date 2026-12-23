import type { PageServerLoad } from './$types';

import { Plant } from '#lib/server/models/plant.ts';
import { UserSettings } from '#lib/server/models/userSettings.ts';
import { requireLogin } from '#lib/auth.ts';
import { DEFAULT_SETTINGS } from '#lib/settings.ts';

import { TZDate } from '@date-fns/tz';
import { differenceInCalendarDays } from 'date-fns';

export const load: PageServerLoad = async () => {
	const user = requireLogin();

	const [plants, settings] = await Promise.all([
		Plant.find({ userId: user.id }).sort({
			'wateringSchedule.nextWateringAt': 1
		}),
		UserSettings.findOne({ userId: user.id }).lean()
	]);

	const timezone = settings?.timezone || DEFAULT_SETTINGS.timezone;
	const now = TZDate.tz(timezone);

	return {
		plants: plants.map((plant) => ({
			id: String(plant._id),
			name: plant.name,
			species: plant.species ?? '',
			imageUrl: plant.imageUrl ?? '',
			location: plant.location ?? '',
			daysLeft: differenceInCalendarDays(
				new TZDate(plant.wateringSchedule!.nextWateringAt, timezone),
				now
			)
		}))
	};
};