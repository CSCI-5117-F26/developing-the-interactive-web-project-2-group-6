import type { PageServerLoad } from './$types';
import { Plant } from '#lib/server/models/plant';
import { requireLogin } from '#lib/auth';
import { DEFAULT_SETTINGS } from '#lib/settings';
import { TZDate } from '@date-fns/tz';
import { differenceInCalendarDays } from 'date-fns';

export const load: PageServerLoad = async () => {
  const user = await requireLogin();
  const plants = await Plant.find({ userId: user.id }).sort({
    'wateringSchedule.nextWateringAt': 1
  });

  const timezone = user.timezone || DEFAULT_SETTINGS.timezone;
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