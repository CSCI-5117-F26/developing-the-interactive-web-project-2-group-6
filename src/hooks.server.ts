import type { Handle } from '@sveltejs/kit/hooks';
import { connectDB } from './lib/server/db';

export const handle: Handle = async ({ event, resolve }) => {
	await connectDB();
	return resolve(event);
};