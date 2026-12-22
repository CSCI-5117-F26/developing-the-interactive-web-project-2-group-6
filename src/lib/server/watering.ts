import { fail } from '@sveltejs/kit';
import { Types } from 'mongoose';
import { put, del } from '@vercel/blob';
import { BLOB_READ_WRITE_TOKEN } from '$app/env/private';

import { CareLog } from '#lib/server/models/careLog.ts';
import { Plant } from '#lib/server/models/plant.ts';
import { addCareDays, getCareDay } from '#lib/server/careDates.ts';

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

export async function waterPlant(
    userId: string,
    plantId: FormDataEntryValue | null,
    photoEntry: FormDataEntryValue | null,
    mode: 'daily' | 'manual' = 'daily'
) {
    if (typeof plantId !== 'string' || !Types.ObjectId.isValid(plantId)) {
        return fail(400, { error: 'Choose a valid plant to water.' });
    }

    const { now, start, nextStart, timezone } = await getCareDay(userId);

    const eligibleFilter = {
        _id: plantId,
        userId,
        ...(mode === 'daily'
            ? {
                'wateringSchedule.nextWateringAt': { $lt: nextStart },
                $or: [{ snoozedUntil: null }, { snoozedUntil: { $lte: now } }]
            }
            : {})
    };

    const plant = await Plant.findOne(eligibleFilter).lean();

    if (!plant) {
        return fail(409, { error: 'That plant is no longer available for watering.' });
    }

    const schedule = plant.wateringSchedule;

    if (!schedule) {
        return fail(409, { error: 'That plant has no watering schedule.' });
    }

    if (
        mode === 'manual' &&
        schedule.lastWateredAt &&
        schedule.lastWateredAt >= start &&
        schedule.lastWateredAt < nextStart
    ) {
        return fail(409, { error: 'This plant has already been watered today.' });
    }

    // Validate the optional progress photo.
    const photo = photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;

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

    // Update the schedule using the user's local calendar.
    const nextWateringAt = addCareDays(now, schedule.frequencyDays, timezone);

    const updated = await Plant.findOneAndUpdate(
        {
            ...eligibleFilter,
            'wateringSchedule.nextWateringAt': schedule.nextWateringAt,
            'wateringSchedule.lastWateredAt': schedule.lastWateredAt ?? null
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
        if (progressPhotoUrl && BLOB_READ_WRITE_TOKEN) {
            try {
                await del(progressPhotoUrl, { token: BLOB_READ_WRITE_TOKEN });
            } catch (error) {
                console.error('Could not remove unused progress photo.', error);
            }
        }

        return fail(409, { error: 'That plant was updated already. Refresh and try again.' });
    }

    await CareLog.create({
        userId,
        plantId: updated._id,
        actionType: 'watered',
        completedAt: now,
        progressPhotoUrl
    });

    return null;
}