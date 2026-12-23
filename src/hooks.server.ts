import type { Handle } from '@sveltejs/kit/hooks';
import { auth } from '#lib/auth.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { connectDB } from '#lib/server/db.ts';

export const handle: Handle = async ({ event, resolve }) => {
	await connectDB();

	const session = await auth.api.getSession({
		headers: event.request.headers
	});

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};