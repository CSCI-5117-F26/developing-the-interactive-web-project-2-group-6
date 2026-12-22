<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let plant = $derived(data.plant);
	let saving = $state(false);

	const lightLabels: Record<string, string> = {
		bright_direct: 'Bright direct',
		bright_indirect: 'Bright indirect',
		indirect: 'Indirect',
		low_light: 'Low light'
	};

	function plural(n: number) {
		return n === 1 ? '1 day' : `${n} days`;
	}

	let frequency = $derived(
		plant.frequencyDays === 1 ? 'Every day' : `Every ${plant.frequencyDays} days`
	);

	let status = $derived.by(() => {
		if (plant.wateredToday) return `Watered today. Next watering in ${plural(plant.frequencyDays)}`;
		if (plant.daysLeft < 0) return `Watering overdue by ${plural(-plant.daysLeft)}`;
		if (plant.daysLeft === 0) return 'Water needed today';
		return `Water needed in ${plural(plant.daysLeft)}`;
	});
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-green-950">
	<header class="flex items-center justify-between">
		<a
			href={resolve('/')}
			aria-label="Go back"
			class="flex size-9 items-center justify-center rounded-xl bg-white text-lg font-bold text-green-900 shadow-sm active:translate-y-0.5"
		>
			&lsaquo;
		</a>

		<h1 class="text-base font-bold text-green-900">{plant.name}</h1>

		<button
			type="button"
			class="cursor-pointer rounded-xl bg-white px-3 py-1.5 text-sm font-medium text-green-700 shadow-sm active:translate-y-0.5"
		>
			Edit
		</button>
	</header>

	<div class="overflow-hidden rounded-xl bg-white shadow-sm">
		{#if plant.imageUrl}
			<img src={plant.imageUrl} alt={plant.name} class="h-52 w-full bg-green-50 object-cover" />
		{:else}
			<div class="flex h-52 items-center justify-center text-sm text-green-700">No photo yet</div>
		{/if}
	</div>

	<section class="flex flex-col gap-1 px-1">
		<h2 class="text-xl font-bold text-green-900">{plant.name}</h2>
		{#if plant.species}
			<p class="text-sm text-green-700">{plant.species}</p>
		{/if}
		<p class="mt-1 text-sm font-medium {plant.daysLeft < 0 ? 'text-red-600' : 'text-green-600'}">
			{status}
		</p>
	</section>

	<section class="grid grid-cols-3 gap-3">
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Light</span>
			<span class="text-sm font-medium text-green-900">
				{lightLabels[plant.lightRequirement ?? ''] ?? '—'}
			</span>
		</div>
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Water</span>
			<span class="text-sm font-medium text-green-900">{plant.waterAmount || '—'}</span>
		</div>
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Location</span>
			<span class="text-sm font-medium text-green-900">{plant.location || '—'}</span>
		</div>
	</section>

	<section class="overflow-hidden rounded-xl bg-white shadow-sm">
		<div class="border-b border-green-100 px-4 py-3">
			<h3 class="text-base font-bold text-green-900">Water schedule</h3>
		</div>

		<div class="divide-y divide-green-100 text-sm">
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Frequency</span>
				<span class="font-medium text-green-700">{frequency}</span>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Last watered</span>
				<span class="font-medium text-green-700">
					{plant.wateredToday ? 'Today' : plant.lastWatered}
				</span>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Next watering</span>
				<span class="font-medium text-green-700">{plant.nextWatering}</span>
			</div>
		</div>

		<form
			method="POST"
			action="?/water"
			class="p-4 pt-2"
			use:enhance={() => {
				saving = true;
				return async ({ update }) => {
					await update();
					saving = false;
				};
			}}
		>
			<button
				type="submit"
				disabled={saving || plant.wateredToday}
				class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
			>
				{plant.wateredToday ? 'Watered ✓' : saving ? 'Saving...' : 'Mark as watered'}
			</button>
		</form>
	</section>

	{#if plant.about}
		<section class="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
			<h3 class="text-base font-bold text-green-900">About this plant</h3>
			<p class="text-sm leading-relaxed text-green-800">{plant.about}</p>
		</section>
	{/if}
</main>
