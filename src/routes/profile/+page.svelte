<script lang="ts">
	import { enhance } from '$app/forms';
	import { THEMES, TIMEZONES } from '#lib/settings';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '#lib/auth-client.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let signingOut = $state(false);

	async function logOut() {
		signingOut = true;
		await authClient.signOut();
		await goto(resolve('/login'), { refreshAll: true });
	}
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-green-950">
	<header class="flex items-center justify-between">
		<a
			href="/"
			aria-label="Go back"
			class="flex size-9 items-center justify-center rounded-xl bg-white text-lg font-bold text-green-900 shadow-sm active:translate-y-0.5"
		>
			&lsaquo;
		</a>
		<h1 class="text-base font-bold text-green-900">Profile</h1>
		<span class="size-9"></span>
	</header>
	<header class="flex items-center gap-4">
		<img
			class="size-20 rounded-full border-main-200 object-cover shadow-sm"
			src={data.user.image ?? ''}
			alt="{data.user.name}'s avatar"
		/>
		<div>
			<p class="text-base font-bold text-green-900">{data.user.name}</p>
			<p class="text-sm text-green-700">{data.user.email}</p>
		</div>
	</header>

	<div
		class="flex flex-col divide-y divide-green-200 overflow-hidden rounded-xl bg-white shadow-sm"
	>
		<form
			method="POST"
			use:enhance={() => {
				return async ({ update }) => {
					await update({ reset: false });
				};
			}}
			onchange={(e) => e.currentTarget.requestSubmit()}
			class="flex flex-col divide-y divide-green-200 overflow-hidden rounded-xl bg-white shadow-sm"
		>
			<label class="flex items-center justify-between p-4">
				Time Zone
				<select
					name="timezone"
					value={data.settings.timezone}
					class="max-w-48 rounded-md bg-transparent text-right text-green-700"
				>
					{#each TIMEZONES as tz (tz)}
						<option value={tz}>{tz.replaceAll('_', ' ')}</option>
					{/each}
				</select>
			</label>

			<label class="flex items-center justify-between p-4">
				Appearance
				<select
					name="theme"
					value={data.settings.theme}
					class="rounded-md bg-transparent text-right text-green-700 capitalize"
				>
					{#each THEMES as t (t)}
						<option value={t}>{t}</option>
					{/each}
				</select>
			</label>

			<label class="flex items-center justify-between p-4">
				Notifications
				<div class="relative inline-block h-5 w-11">
					<input
						checked={data.settings.notificationsEnabled}
						name="notificationsEnabled"
						id="switch-component"
						type="checkbox"
						class="peer h-5 w-11 cursor-pointer appearance-none rounded-full bg-slate-100 transition-colors duration-300 checked:bg-slate-800"
					/>
					<label
						for="switch-component"
						class="absolute top-0 left-0 h-5 w-5 cursor-pointer rounded-full border border-slate-300 bg-white shadow-sm transition-transform duration-300 peer-checked:translate-x-6 peer-checked:border-slate-800"
					>
					</label>
				</div>
			</label>
		</form>
	</div>

	<div class="flex justify-end">
		<button
			type="button"
			onclick={logOut}
			disabled={signingOut}
			class="cursor-pointer rounded-xl bg-white p-4 px-2.5 text-green-900 shadow-sm active:translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
		>
			{signingOut ? 'Logging out…' : 'Log Out'}
		</button>
	</div>
</main>
