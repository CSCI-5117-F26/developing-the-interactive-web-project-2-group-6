import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { requireLogin } from '#lib/auth';
import { UserSettings } from '#lib/server/models/userSettings';
import { THEMES, TIMEZONES, DEFAULT_SETTINGS } from '#lib/settings';
import type { Actions, PageServerLoad } from './$types';

const settingsInput = z.object({
  timezone: z.enum(TIMEZONES as [string, ...string[]]),
  theme: z.enum(THEMES),
  notificationsEnabled: z.boolean()
});

export const load: PageServerLoad = async () => {
  const user = await requireLogin();
  const doc = await UserSettings.findOne({ userId: user.id }).lean();

  return {
    user,
    settings: {
      timezone: doc?.timezone ?? DEFAULT_SETTINGS.timezone,
      theme: doc?.theme ?? DEFAULT_SETTINGS.theme,
      notificationsEnabled: doc?.notificationsEnabled ?? DEFAULT_SETTINGS.notificationsEnabled
    }
  };
};

export const actions: Actions = {
  default: async ({ request }) => {
    const user = await requireLogin();
    const form = await request.formData();

    const parsed = settingsInput.safeParse({
      timezone: form.get('timezone'),
      theme: form.get('theme'),
      notificationsEnabled: form.get('notificationsEnabled') === 'on'
    });
    if (!parsed.success) return fail(400, { error: 'Invalid settings' });

    await UserSettings.findOneAndUpdate({ userId: user.id }, parsed.data, {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    });

    return { success: true };
  }
};