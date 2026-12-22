import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Plant } from '#lib/server/models/plant';
import { requireLogin } from '#lib/auth';

const LIGHT_VALUES = ['bright_direct', 'bright_indirect', 'indirect', 'low_light'] as const;
type Light = (typeof LIGHT_VALUES)[number];

const MAX_NAME_LENGTH = 60;
const MAX_DAYS = 365;

function addDays(date: Date, days: number) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
}

function parseDays(value: FormDataEntryValue | null): number | null {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= MAX_DAYS ? n : null;
}

export const load: PageServerLoad = () => {
    requireLogin();
};

export const actions: Actions = {
    default: async ({ request }) => {
        const user = requireLogin();
        const data = await request.formData();

        const name = String(data.get('name') ?? '').trim();
        const imageUrl = String(data.get('imageUrl') ?? '').trim();
        const light = String(data.get('lightRequirement') ?? '');
        const wateringDays = parseDays(data.get('wateringFrequencyDays'));
        const fertilizerDays = parseDays(data.get('fertilizerFrequencyDays'));

        const values = {
            name,
            imageUrl,
            lightRequirement: light,
            wateringFrequencyDays: String(data.get('wateringFrequencyDays') ?? ''),
            fertilizerFrequencyDays: String(data.get('fertilizerFrequencyDays') ?? '')
        };

        const errors: Record<string, string> = {};
        if (!name) errors.name = 'Please name your plant.';
        else if (name.length > MAX_NAME_LENGTH)
            errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
        if (wateringDays === null) errors.watering = 'Choose a valid watering schedule.';
        if (fertilizerDays === null) errors.fertilizer = 'Choose a valid fertilizer schedule.';
        if (!LIGHT_VALUES.includes(light as Light)) errors.light = 'Choose a light level.';

        if (Object.keys(errors).length > 0) {
            return fail(400, { errors, values });
        }

        const now = new Date();

        const plant = await Plant.create({
            userId: user.id,
            name,
            imageUrl,
            lightRequirement: light as Light,
            wateringSchedule: {
                frequencyDays: wateringDays!,
                lastWateredAt: null,
                nextWateringAt: addDays(now, wateringDays!)
            },
            fertilizerSchedule: {
                frequencyDays: fertilizerDays!,
                lastFertilizedAt: null,
                nextFertilizingAt: addDays(now, fertilizerDays!)
            }
        });

        redirect(303, `/plants/${plant._id.toString()}`);
    }
};