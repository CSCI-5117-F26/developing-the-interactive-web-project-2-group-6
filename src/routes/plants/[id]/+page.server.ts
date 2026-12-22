import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Plant } from '../../../lib/server/models/plant';
import { CareLog } from '../../../lib/server/models/careLog';
import { UserSettings } from '../../../lib/server/models/userSettings';
import { requireLogin } from '../../../lib/auth';
import { DEFAULT_SETTINGS } from '../../../lib/settings';
import { isValidObjectId } from 'mongoose';
import { TZDate } from '@date-fns/tz';
import { addDays, differenceInCalendarDays, format, isSameDay } from 'date-fns';

const DATE_FORMAT = 'MMM d, yyyy';
const LIGHT_VALUES = ['bright_direct', 'bright_indirect', 'indirect', 'low_light'] as const;
const MAX_DAYS = 365;

function getFormString(data: FormData, name: string) {
	const value = data.get(name);
	return typeof value === 'string' ? value : '';
}

function parseDays(value: string) {
	const days = Number(value);
	return Number.isInteger(days) && days >= 1 && days <= MAX_DAYS ? days : null;
}

export const load: PageServerLoad = async ({ params }) => {
	const user = requireLogin();

	if (!isValidObjectId(params.id)) error(404, 'Plant not found');

	const [plant, settings] = await Promise.all([
		Plant.findOne({ _id: params.id, userId: user.id }),
		UserSettings.findOne({ userId: user.id }).lean()
	]);

	if (!plant) error(404, 'Plant not found');

	const schedule = plant.wateringSchedule!;
	const timezone = settings?.timezone || DEFAULT_SETTINGS.timezone;
	const now = TZDate.tz(timezone);
	const last = schedule.lastWateredAt
		? new TZDate(schedule.lastWateredAt, timezone)
		: null;
	const next = new TZDate(schedule.nextWateringAt, timezone);

	const photoLogs = await CareLog.find({
		userId: user.id,
		plantId: plant._id,
		actionType: 'watered',
		progressPhotoUrl: { $type: 'string', $ne: '' }
	})
		.sort({ completedAt: 1, _id: 1 })
		.select('progressPhotoUrl completedAt')
		.lean();

	const growthPhotos = photoLogs.map((log) => ({
		id: log._id.toString(),
		url: log.progressPhotoUrl ?? '',
		date: format(new TZDate(log.completedAt, timezone), DATE_FORMAT)
	}));

	// Include the original plant photo as a starting point.
	if (plant.imageUrl) {
		growthPhotos.unshift({
			id: `${plant._id}-original`,
			url: plant.imageUrl,
			date: 'Original'
		});
	}

	return {
		user,
		growthPhotos,
		plant: {
			name: plant.name,
			species: plant.species ?? '',
			imageUrl: plant.imageUrl ?? '',
			lightRequirement: plant.lightRequirement,
			waterAmount: plant.waterAmount ?? '',
			location: plant.location ?? '',
			about: plant.about ?? '',
			frequencyDays: schedule.frequencyDays,
			fertilizerFrequencyDays: plant.fertilizerSchedule?.frequencyDays ?? 7,
			lastWatered: last ? format(last, DATE_FORMAT) : 'Never',
			nextWatering: format(next, DATE_FORMAT),
			wateredToday: !!last && isSameDay(last, now),
			daysLeft: differenceInCalendarDays(next, now)
		}
	};
};

export const actions: Actions = {
	update: async ({ params, request }) => {
		const user = requireLogin();
		if (!isValidObjectId(params.id)) error(404, 'Plant not found');

		const data = await request.formData();
		const name = getFormString(data, 'name').trim();
		const species = getFormString(data, 'species').trim();
		const light = getFormString(data, 'lightRequirement');
		const waterAmount = getFormString(data, 'waterAmount').trim();
		const location = getFormString(data, 'location').trim();
		const about = getFormString(data, 'about').trim();
		const wateringFrequencyDays = getFormString(data, 'wateringFrequencyDays');
		const fertilizerFrequencyDays = getFormString(data, 'fertilizerFrequencyDays');
		const wateringDays = parseDays(wateringFrequencyDays);
		const fertilizerDays = parseDays(fertilizerFrequencyDays);
		const lightRequirement = LIGHT_VALUES.find((value) => value === light);

		const values = {
			name,
			species,
			lightRequirement: light,
			waterAmount,
			location,
			about,
			wateringFrequencyDays,
			fertilizerFrequencyDays
		};
		const errors: Record<string, string> = {};

		if (!name) errors.name = 'Please enter a plant name.';
		else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.';
		if (species.length > 100) errors.species = 'Species must be 100 characters or fewer.';
		if (!lightRequirement) errors.lightRequirement = 'Choose a light level.';
		if (waterAmount.length > 100)
			errors.waterAmount = 'Water amount must be 100 characters or fewer.';
		if (location.length > 100) errors.location = 'Location must be 100 characters or fewer.';
		if (about.length > 1000) errors.about = 'About must be 1000 characters or fewer.';
		if (wateringDays === null) errors.wateringFrequencyDays = 'Choose 1 to 365 days.';
		if (fertilizerDays === null) errors.fertilizerFrequencyDays = 'Choose 1 to 365 days.';

		if (
			Object.keys(errors).length > 0 ||
			wateringDays === null ||
			fertilizerDays === null ||
			!lightRequirement
		) {
			return fail(400, { errors, values });
		}

		const plant = await Plant.findOne({ _id: params.id, userId: user.id });
		if (!plant) error(404, 'Plant not found');

		const now = new Date();
		plant.name = name;
		plant.species = species;
		plant.lightRequirement = lightRequirement;
		plant.waterAmount = waterAmount;
		plant.location = location;
		plant.about = about;
		plant.wateringSchedule!.frequencyDays = wateringDays;
		plant.wateringSchedule!.nextWateringAt = addDays(
			plant.wateringSchedule!.lastWateredAt ?? now,
			wateringDays
		);
		plant.fertilizerSchedule = {
			frequencyDays: fertilizerDays,
			lastFertilizedAt: plant.fertilizerSchedule?.lastFertilizedAt ?? null,
			nextFertilizingAt: addDays(plant.fertilizerSchedule?.lastFertilizedAt ?? now, fertilizerDays)
		};

		await plant.save();
		redirect(303, `/plants/${plant._id.toString()}`);
	},

	delete: async ({ params }) => {
		const user = requireLogin();
		if (!isValidObjectId(params.id)) error(404, 'Plant not found');

		const plant = await Plant.findOneAndDelete({ _id: params.id, userId: user.id });
		if (!plant) error(404, 'Plant not found');

		await CareLog.deleteMany({ plantId: plant._id, userId: user.id });
		redirect(303, '/plants/manage');
	},

	water: async ({ params }) => {
		const user = requireLogin();
		const plant = await Plant.findOne({ _id: params.id, userId: user.id });
		if (!plant) error(404, 'Plant not found');
		const schedule = plant.wateringSchedule!;
		const settings = await UserSettings.findOne({ userId: user.id }).lean();
		const now = TZDate.tz(settings?.timezone || DEFAULT_SETTINGS.timezone);
		schedule.lastWateredAt = new Date(now.getTime());
		schedule.nextWateringAt = new Date(addDays(now, schedule.frequencyDays).getTime());
		plant.snoozedUntil = null;

		await plant.save();
	}
};
