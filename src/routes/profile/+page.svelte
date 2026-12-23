<script lang="ts">
	import { onMount } from 'svelte';
	import { VAPID_PUBLIC_KEY } from '$app/env/public';
	import { enhance } from '$app/forms';
	import { THEMES, TIMEZONES } from '#lib/settings.ts';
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

	let enabled = $state(false);
	let busy = $state(true);
	let message = $state('Checking this browser…');
	onMount(() => updateSubscription('status'));

	async function updateSubscription(action: 'status' | 'enable' | 'disable') {
		if (!VAPID_PUBLIC_KEY) {
			message = 'Reminders have not been configured on this server.';
			return;
		}
		if (!navigator.serviceWorker || !window.PushManager || !window.Notification) {
			message = 'Use a supported browser over HTTPS. On iPhone, open Rootine from the Home Screen.';
			return;
		}
		busy = true;
		try {
			if (action === 'enable' && (await Notification.requestPermission()) !== 'granted') {
				message = 'Allow notifications in your browser settings.';
				return;
			}
			await navigator.serviceWorker.register('/watering-worker.js');
			const { pushManager } = await navigator.serviceWorker.ready;
			const sub =
				action === 'enable'
					? await pushManager.subscribe({
							userVisibleOnly: true,
							applicationServerKey: VAPID_PUBLIC_KEY
						})
					: await pushManager.getSubscription();

			if (sub) {
				const result = await fetch('/api/notifications', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ action, ...sub.toJSON() })
				});
				if (!result.ok) throw new Error();
				enabled = (await result.json()).enabled;
				if (action === 'disable') await sub.unsubscribe();
			} else {
				enabled = false;
			}
			message = enabled
				? 'One reminder for all plants due today.'
				: 'Reminders are off on this browser.';
		} catch {
			message = 'Could not update reminders. Check browser permissions and reload.';
		} finally {
			busy = false;
		}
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
		</form>

		<label class="flex items-center justify-between p-4 transition-colors">
			<span>
				Notifications <small class="block text-green-700" aria-live="polite">{message}</small>
			</span>
			<!-- https://www.material-tailwind.com/docs/html/switch -->
			<div class="relative inline-block h-5 w-11">
				<input
					checked={enabled}
					disabled={busy}
					onclick={(event) => {
						event.preventDefault();
						void updateSubscription(enabled ? 'disable' : 'enable');
					}}
					id="switch-component"
					type="checkbox"
					class="peer h-5 w-11 cursor-pointer appearance-none rounded-full bg-slate-100 transition-colors duration-300 checked:bg-slate-800"
				/>
				<span
					class="pointer-events-none absolute top-0 left-0 h-5 w-5 cursor-pointer rounded-full border border-slate-300 bg-white shadow-sm transition-transform duration-300 peer-checked:translate-x-6 peer-checked:border-slate-800"
				>
				</span>
			</div>
		</label>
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
