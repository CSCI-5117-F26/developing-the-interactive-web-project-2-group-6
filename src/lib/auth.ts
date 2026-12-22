import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import mongoose from 'mongoose';
import { connectDB } from '#lib/server/db';
import { redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { DEFAULT_SETTINGS } from '#lib/settings'

import {
  BETTER_AUTH_SECRET,
  BETTER_AUTH_URL,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET
} from '$app/env/private';

await connectDB();
const db = mongoose.connection.getClient().db();

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: BETTER_AUTH_URL,
  secret: BETTER_AUTH_SECRET,
  socialProviders: {
    github: {
      clientId: GITHUB_CLIENT_ID as string,
      clientSecret: GITHUB_CLIENT_SECRET as string,
    }
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await UserSettings.findOneAndUpdate(
            { userId: user.id },
            { $setOnInsert: { userId: user.id, ...DEFAULT_SETTINGS } },
            { upsert: true }
          );
        }
      }
    }
  }
});

export function requireLogin() {
  const { locals, url } = getRequestEvent();

  if (!locals.user) {
    const redirectTo = url.pathname + url.search;
    const params = new URLSearchParams({ redirectTo });

    redirect(303, `/login?${params}`);
  }

  return locals.user;
}