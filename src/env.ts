import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	VAPID_PUBLIC_KEY: { public: true },
	VAPID_PRIVATE_KEY: {},
	CRON_SECRET: {},
	VAPID_SUBJECT: {},
	MONGODB_URI: {},
	GITHUB_CLIENT_ID: {},
	GITHUB_CLIENT_SECRET: {},
	BETTER_AUTH_SECRET: {},
	BETTER_AUTH_URL: {},
	BLOB_READ_WRITE_TOKEN: {
		schema: (value) => value || undefined
	}
});
