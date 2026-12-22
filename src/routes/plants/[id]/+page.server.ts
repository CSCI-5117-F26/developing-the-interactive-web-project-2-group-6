import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Plant } from '#lib/server/models/plant';
import { requireLogin } from '#lib/auth';
import { DEFAULT_SETTINGS } from '#lib/settings';
import { isValidObjectId } from 'mongoose';
import { TZDate } from '@date-fns/tz';
import { addDays, differenceInCalendarDays, format, isSameDay } from 'date-fns';

const DATE_FORMAT = 'MMM d, yyyy';

export const load: PageServerLoad = async ({ params }) => {
  const user = await requireLogin();
  const plant = await Plant.findOne({ _id: params.id, userId: user.id });
  if (!plant) error(404, 'Plant not found');
  const schedule = plant.wateringSchedule!;

  const timezone = user.timezone || DEFAULT_SETTINGS.timezone;
  const now = TZDate.tz(timezone);
  const last = schedule.lastWateredAt ? new TZDate(schedule.lastWateredAt, timezone) : null;
  const next = new TZDate(schedule.nextWateringAt, timezone);

  return {
    user,
    plant: {
      name: plant.name,
      species: plant.species ?? '',
      imageUrl: plant.imageUrl ?? '',
      lightRequirement: plant.lightRequirement,
      waterAmount: plant.waterAmount ?? '',
      location: plant.location ?? '',
      about: plant.about ?? '',
      frequencyDays: schedule.frequencyDays,
      lastWatered: last ? format(last, DATE_FORMAT) : 'Never',
      nextWatering: format(next, DATE_FORMAT),
      wateredToday: !!last && isSameDay(last, now),
      daysLeft: differenceInCalendarDays(next, now)
    }
  };
};

export const actions: Actions = {
  water: async ({ params }) => {
    const user = await requireLogin();
    const plant = await Plant.findOne({ _id: params.id, userId: user.id });
    if (!plant) error(404, 'Plant not found');
    const schedule = plant.wateringSchedule!;
    const now = TZDate.tz(user.timezone || DEFAULT_SETTINGS.timezone);
    schedule.lastWateredAt = new Date(now.getTime());
    schedule.nextWateringAt = new Date(addDays(now, schedule.frequencyDays).getTime());
    plant.snoozedUntil = null;

    await plant.save();
  }
};