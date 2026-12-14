<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';

	let loading = $state(false);
	let error = $state('');

	let redirectTo = $derived.by(() => {
		const target = page.url.searchParams.get('redirectTo');
		return target && target.startsWith('/') && !target.startsWith('//') ? target : '/';
	});

	async function continueWithGithub() {
		loading = true;
		error = '';
		const { error: signInError } = await authClient.signIn.social({
			provider: 'github',
			callbackURL: redirectTo
		});
		if (signInError) {
			error = signInError.message ?? 'Could not sign in with GitHub. Please try again.';
			loading = false;
		}
	}
</script>

<main class="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4 text-green-950">
	<div class="flex flex-col gap-8 rounded-xl bg-white px-6 py-10 text-center shadow-sm">
		<div class="flex flex-col gap-1">
			<h1 class="text-3xl font-bold tracking-tight text-green-900">Log in</h1>
			<p class="text-sm text-green-700">below</p>
		</div>

		<div class="flex flex-col gap-3">
			<button
				type="button"
				onclick={continueWithGithub}
				disabled={loading}
				class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
			>
				{loading ? 'Redirecting to GitHub…' : 'Continue with GitHub'}
			</button>

			<button
				type="button"
				disabled
				title="Email sign-in is not available yet"
				class="w-full cursor-not-allowed rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-900 opacity-60 shadow-sm"
			>
				Continue with Email
			</button>

			{#if error}
				<p class="text-sm text-red-600" role="alert">{error}</p>
			{/if}
		</div>

		<a href={resolve('/signup')} class="text-sm font-medium text-green-700 hover:text-green-900">
			Create new Account
		</a>
	</div>
</main>
