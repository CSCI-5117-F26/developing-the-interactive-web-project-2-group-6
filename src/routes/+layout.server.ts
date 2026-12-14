import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, url }) => {
	const isLogin =
		url.pathname === '/login' ||
		url.pathname.startsWith('/login/') ||
		url.pathname === '/signup' ||
		url.pathname.startsWith('/signup/');
	const isAuthApi = url.pathname.startsWith('/api/auth');

	if (!locals.user && !isLogin && !isAuthApi) {
		const redirectTo = url.pathname + url.search;
		const params = new URLSearchParams({ redirectTo });
		redirect(303, `/login?${params}`);
	}

	if (locals.user && isLogin) {
		redirect(303, '/');
	}

	return { user: locals.user ?? null };
};
