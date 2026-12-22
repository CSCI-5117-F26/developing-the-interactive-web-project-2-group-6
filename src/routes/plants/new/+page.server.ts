import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { put } from '@vercel/blob';
import { BLOB_READ_WRITE_TOKEN } from '$app/env/private';
import { Plant } from '../../../lib/server/models/plant';
import { requireLogin } from '../../../lib/auth';
import { addCareDays, getCareDay } from '#lib/server/careDates.ts';

const LIGHT_VALUES = ['bright_direct', 'bright_indirect', 'indirect', 'low_light'] as const;
type Light = (typeof LIGHT_VALUES)[number];

const MAX_NAME_LENGTH = 60;
const MAX_DAYS = 365;
const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024;
const IMAGE_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
type FormValues = {
	name: string;
	species: string;
	waterAmount: string;
	location: string;
	about: string;
	lightRequirement: string;
	wateringFrequencyDays: string;
	fertilizerFrequencyDays: string;
};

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

function uploadFailure(status: 500 | 502, message: string, values: FormValues) {
	const errors: Record<string, string> = { image: message };
	return fail(status, { errors, values });
}

function addDays(date: Date, days: number) {
	const d = new Date(date);
	d.setDate(d.getDate() + days);
	return d;
}

function getFormString(data: FormData, name: string) {
	const value = data.get(name);
	return typeof value === 'string' ? value : '';
}

function parseDays(value: string): number | null {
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

		const name = getFormString(data, 'name').trim();
		const imageEntry = data.get('image');
		const imageFile = imageEntry instanceof File && imageEntry.size > 0 ? imageEntry : null;
		const light = getFormString(data, 'lightRequirement');
		const species = getFormString(data, 'species').trim();
		const waterAmount = getFormString(data, 'waterAmount').trim();
		const location = getFormString(data, 'location').trim();
		const about = getFormString(data, 'about').trim();
		const wateringFrequencyDays = getFormString(data, 'wateringFrequencyDays');
		const fertilizerFrequencyDays = getFormString(data, 'fertilizerFrequencyDays');
		const wateringDays = parseDays(wateringFrequencyDays);
		const fertilizerDays = parseDays(fertilizerFrequencyDays);

		const values: FormValues = {
			name,
			species,
			waterAmount,
			location,
			about,
			lightRequirement: light,
			wateringFrequencyDays,
			fertilizerFrequencyDays
		};

		const errors: Record<string, string> = {};
		if (!name) errors.name = 'Please name your plant.';
		else if (name.length > MAX_NAME_LENGTH)
			errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
		if (species.length > 100) errors.species = 'Species must be 100 characters or fewer.';
		if (waterAmount.length > 100)
			errors.waterAmount = 'Water amount must be 100 characters or fewer.';
		if (location.length > 100) errors.location = 'Location must be 100 characters or fewer.';
		if (about.length > 1000) errors.about = 'About must be 1000 characters or fewer.';
		if (wateringDays === null) errors.watering = 'Choose a valid watering schedule.';
		if (fertilizerDays === null) errors.fertilizer = 'Choose a valid fertilizer schedule.';
		if (!LIGHT_VALUES.includes(light as Light)) errors.light = 'Choose a light level.';
		if (typeof imageEntry === 'string' && imageEntry !== '') {
			errors.image = 'Choose a valid image file.';
		} else if (imageFile) {
			if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
				errors.image = 'Image must be 4 MB or smaller.';
			} else if (!IMAGE_CONTENT_TYPES.has(imageFile.type)) {
				errors.image = 'Choose a JPG, PNG, or WebP image.';
			} else if (!(await hasValidImageSignature(imageFile))) {
				errors.image = 'The selected file is not a valid image.';
			}
		}

		if (Object.keys(errors).length > 0) {
			return fail(400, { errors, values });
		}

		let imageUrl = '';
		if (imageFile) {
			if (!BLOB_READ_WRITE_TOKEN) {
				return uploadFailure(500, 'Image uploads are not configured on the server.', values);
			}

			try {
				const blob = await put(`plants/${crypto.randomUUID()}`, imageFile, {
					access: 'public',
					contentType: imageFile.type,
					token: BLOB_READ_WRITE_TOKEN
				});
				imageUrl = blob.url;
			} catch (error) {
				console.error('Vercel Blob image upload failed.', error);
				return uploadFailure(502, 'Photo upload failed. Please try again.', values);
			}
		}

		const { now, timezone } = await getCareDay(user.id);

		const plant = await Plant.create({
			userId: user.id,
			name,
			species,
			imageUrl,
			lightRequirement: light as Light,
			waterAmount,
			location,
			about,
			wateringSchedule: {
				frequencyDays: wateringDays!,
				lastWateredAt: null,
				nextWateringAt: addCareDays(now, wateringDays!, timezone)
			},
			fertilizerSchedule: {
				frequencyDays: fertilizerDays!,
				lastFertilizedAt: null,
				nextFertilizingAt: addCareDays(now, fertilizerDays!, timezone)
			}
		});

		redirect(303, `/plants/${plant._id.toString()}`);
	}
};
