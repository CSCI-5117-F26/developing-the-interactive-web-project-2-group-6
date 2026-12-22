<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let plant = $derived(data.plant);
	let saving = $state(false);
	let editing = $state(false);
	let name = $state('');
	let species = $state('');
	let lightRequirement = $state('');
	let waterAmount = $state('');
	let location = $state('');
	let about = $state('');
	let wateringFrequencyDays = $state(1);
	let fertilizerFrequencyDays = $state(7);

	const lightLabels: Record<string, string> = {
		bright_direct: 'Bright direct',
		bright_indirect: 'Bright indirect',
		indirect: 'Indirect',
		low_light: 'Low light'
	};
	const lightOptions = [
		{ value: 'bright_direct', label: 'Bright direct' },
		{ value: 'bright_indirect', label: 'Bright indirect' },
		{ value: 'indirect', label: 'Indirect' },
		{ value: 'low_light', label: 'Low light' }
	];

	function startEditing() {
		name = plant.name;
		species = plant.species;
		lightRequirement = plant.lightRequirement ?? '';
		waterAmount = plant.waterAmount;
		location = plant.location;
		about = plant.about;
		wateringFrequencyDays = plant.frequencyDays;
		fertilizerFrequencyDays = plant.fertilizerFrequencyDays;
		editing = true;
	}

	function confirmDelete(event: SubmitEvent) {
		if (!window.confirm(`Delete ${plant.name}? This cannot be undone.`)) {
			event.preventDefault();
		}
	}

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

		{#if editing}
			<button
				type="submit"
				form="plant-edit-form"
				disabled={saving}
				class="cursor-pointer rounded-xl bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm active:translate-y-0.5 disabled:opacity-60"
			>
				{saving ? 'Saving...' : 'Save'}
			</button>
		{:else}
			<button
				type="button"
				onclick={startEditing}
				class="cursor-pointer rounded-xl bg-white px-3 py-1.5 text-sm font-medium text-green-700 shadow-sm active:translate-y-0.5"
			>
				Edit
			</button>
		{/if}
	</header>

	{#if editing}
		<form
			id="plant-edit-form"
			method="POST"
			action="?/update"
			class="flex flex-col gap-4"
			use:enhance={() => {
				saving = true;
				return async ({ update }) => {
					await update({ reset: false });
					saving = false;
				};
			}}
		>
			<section class="flex flex-col gap-1">
				<label for="plant-name" class="px-1 text-sm font-semibold text-green-900">Name</label>
				<input
					id="plant-name"
					name="name"
					bind:value={name}
					maxlength="60"
					required
					aria-invalid={form?.errors?.name ? 'true' : undefined}
					class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
				/>
				{#if form?.errors?.name}
					<p class="px-1 text-xs text-red-600" role="alert">{form.errors.name}</p>
				{/if}
			</section>

			<section class="flex flex-col gap-1">
				<label for="plant-species" class="px-1 text-sm font-semibold text-green-900">
					Species
				</label>
				<input
					id="plant-species"
					name="species"
					bind:value={species}
					maxlength="100"
					class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
				/>
				{#if form?.errors?.species}
					<p class="px-1 text-xs text-red-600" role="alert">{form.errors.species}</p>
				{/if}
			</section>

			<section class="flex flex-col gap-1">
				<label for="plant-light" class="px-1 text-sm font-semibold text-green-900">
					Light requirement
				</label>
				<select
					id="plant-light"
					name="lightRequirement"
					bind:value={lightRequirement}
					class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
				>
					{#each lightOptions as option (option.value)}
						<option value={option.value}>{option.label}</option>
					{/each}
				</select>
				{#if form?.errors?.lightRequirement}
					<p class="px-1 text-xs text-red-600" role="alert">{form.errors.lightRequirement}</p>
				{/if}
			</section>

			<div class="grid grid-cols-2 gap-3">
				<section class="flex flex-col gap-1">
					<label for="plant-water-amount" class="px-1 text-sm font-semibold text-green-900">
						Water amount
					</label>
					<input
						id="plant-water-amount"
						name="waterAmount"
						bind:value={waterAmount}
						maxlength="100"
						class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
					/>
					{#if form?.errors?.waterAmount}
						<p class="px-1 text-xs text-red-600" role="alert">{form.errors.waterAmount}</p>
					{/if}
				</section>

				<section class="flex flex-col gap-1">
					<label for="plant-location" class="px-1 text-sm font-semibold text-green-900">
						Location
					</label>
					<input
						id="plant-location"
						name="location"
						bind:value={location}
						maxlength="100"
						class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
					/>
					{#if form?.errors?.location}
						<p class="px-1 text-xs text-red-600" role="alert">{form.errors.location}</p>
					{/if}
				</section>
			</div>

			<div class="grid grid-cols-2 gap-3">
				<section class="flex flex-col gap-1">
					<label for="watering-frequency" class="px-1 text-sm font-semibold text-green-900">
						Water every (days)
					</label>
					<input
						id="watering-frequency"
						type="number"
						name="wateringFrequencyDays"
						bind:value={wateringFrequencyDays}
						min="1"
						max="365"
						required
						class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
					/>
					{#if form?.errors?.wateringFrequencyDays}
						<p class="px-1 text-xs text-red-600" role="alert">
							{form.errors.wateringFrequencyDays}
						</p>
					{/if}
				</section>

				<section class="flex flex-col gap-1">
					<label for="fertilizer-frequency" class="px-1 text-sm font-semibold text-green-900">
						Fertilize every (days)
					</label>
					<input
						id="fertilizer-frequency"
						type="number"
						name="fertilizerFrequencyDays"
						bind:value={fertilizerFrequencyDays}
						min="1"
						max="365"
						required
						class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
					/>
					{#if form?.errors?.fertilizerFrequencyDays}
						<p class="px-1 text-xs text-red-600" role="alert">
							{form.errors.fertilizerFrequencyDays}
						</p>
					{/if}
				</section>
			</div>

			<section class="flex flex-col gap-1">
				<label for="plant-about" class="px-1 text-sm font-semibold text-green-900">About</label>
				<textarea
					id="plant-about"
					name="about"
					bind:value={about}
					maxlength="1000"
					rows="4"
					class="w-full resize-y rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none focus:ring-2 focus:ring-green-500"
				></textarea>
				{#if form?.errors?.about}
					<p class="px-1 text-xs text-red-600" role="alert">{form.errors.about}</p>
				{/if}
			</section>
		</form>

		<div class="flex items-center justify-between gap-3">
			<button
				type="button"
				disabled={saving}
				onclick={() => (editing = false)}
				class="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium text-green-700 hover:text-green-900"
			>
				Cancel
			</button>
			<form method="POST" action="?/delete" onsubmit={confirmDelete}>
				<button
					type="submit"
					disabled={saving}
					class="cursor-pointer rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-sm transition hover:bg-red-100"
				>
					Delete plant
				</button>
			</form>
		</div>
	{:else}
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
	{/if}
</main>
