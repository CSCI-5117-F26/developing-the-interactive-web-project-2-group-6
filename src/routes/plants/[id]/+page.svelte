<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Leaf from '@lucide/svelte/icons/leaf';
	import Sun from '@lucide/svelte/icons/sun';
	import Droplet from '@lucide/svelte/icons/droplet';
	import Check from '@lucide/svelte/icons/check';

	import GrowthGallery from '#lib/components/GrowthGallery.svelte';
	import ProgressPhoto from '#lib/components/ProgressPhoto.svelte';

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

	const lightOptions = [
		{ value: 'bright_direct', label: 'Bright direct' },
		{ value: 'bright_indirect', label: 'Bright indirect' },
		{ value: 'indirect', label: 'Indirect' },
		{ value: 'low_light', label: 'Low light' }
	];

	const inputClass =
		'w-full min-w-0 rounded-xl border border-main-200 bg-main-50/50 px-3 py-3 text-base text-main-950 outline-none focus:border-main-500 focus:ring-2 focus:ring-main-200';

	const labelClass = 'text-sm font-semibold text-main-900';

	const cardClass = 'rounded-2xl border border-main-200/70 bg-white p-4 shadow-sm';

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
		if (plant.wateredToday) {
			return `Watered today. Next watering in ${plural(plant.frequencyDays)}`;
		}

		if (plant.daysLeft < 0) {
			return `Watering overdue by ${plural(-plant.daysLeft)}`;
		}

		if (plant.daysLeft === 0) return 'Water needed today';

		return `Water needed in ${plural(plant.daysLeft)}`;
	});
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-main-950">
	<!-- Page navigation -->
	<header class="flex items-center justify-between gap-3">
		<a
			href={resolve('/plants/manage')}
			class="flex items-center gap-2 text-sm font-semibold text-main-700
				transition hover:text-main-900"
		>
			<ArrowLeft size={18} />
			Your plants
		</a>

		{#if editing}
			<button
				type="button"
				disabled={saving}
				onclick={() => (editing = false)}
				class="cursor-pointer rounded-xl border border-main-200 bg-white
					px-4 py-2.5 text-sm font-semibold text-main-700 disabled:opacity-60"
			>
				Cancel
			</button>
		{:else}
			<button
				type="button"
				onclick={startEditing}
				disabled={saving}
				class="flex cursor-pointer items-center gap-1.5 rounded-xl border
					border-main-200 bg-white px-4 py-2.5 text-sm font-semibold
					text-main-700 transition hover:bg-main-50 disabled:opacity-60"
			>
				<Pencil size={16} />
				Edit
			</button>
		{/if}
	</header>

	{#if editing}
		<h1 class="text-2xl font-extrabold tracking-tight">Edit plant</h1>

		<form
			id="plant-edit-form"
			method="POST"
			action="?/update"
			class="flex flex-col gap-4"
			use:enhance={() => {
				saving = true;

				return async ({ result, update }) => {
					try {
						await update({ reset: false });

						if (result.type === 'redirect' || result.type === 'success') {
							editing = false;
						}
					} finally {
						saving = false;
					}
				};
			}}
		>
			<!-- Plant information -->
			<section class="{cardClass} flex flex-col gap-4">
				<h2 class="text-lg font-bold">Plant information</h2>

				<div class="flex flex-col gap-1.5">
					<label for="plant-name" class={labelClass}>Name</label>
					<input
						id="plant-name"
						name="name"
						bind:value={name}
						maxlength="60"
						required
						aria-invalid={form?.errors?.name ? 'true' : undefined}
						class={inputClass}
					/>
					{#if form?.errors?.name}
						<p class="text-xs text-red-700" role="alert">{form.errors.name}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<label for="plant-species" class={labelClass}>Species</label>
					<input
						id="plant-species"
						name="species"
						bind:value={species}
						maxlength="100"
						class={inputClass}
					/>
					{#if form?.errors?.species}
						<p class="text-xs text-red-700" role="alert">{form.errors.species}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<label for="plant-location" class={labelClass}>Location</label>
					<input
						id="plant-location"
						name="location"
						bind:value={location}
						maxlength="100"
						class={inputClass}
					/>
					{#if form?.errors?.location}
						<p class="text-xs text-red-700" role="alert">{form.errors.location}</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<label for="plant-light" class={labelClass}>Light requirement</label>
					<select
						id="plant-light"
						name="lightRequirement"
						bind:value={lightRequirement}
						class={inputClass}
					>
						{#each lightOptions as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
					{#if form?.errors?.lightRequirement}
						<p class="text-xs text-red-700" role="alert">
							{form.errors.lightRequirement}
						</p>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<label for="plant-about" class={labelClass}>About</label>
					<textarea
						id="plant-about"
						name="about"
						bind:value={about}
						maxlength="1000"
						rows="4"
						class="{inputClass} resize-y"></textarea>
					{#if form?.errors?.about}
						<p class="text-xs text-red-700" role="alert">{form.errors.about}</p>
					{/if}
				</div>
			</section>

			<!-- Care settings -->
			<section class="{cardClass} flex flex-col gap-4">
				<h2 class="text-lg font-bold">Care settings</h2>

				<div class="flex flex-col gap-1.5">
					<label for="plant-water-amount" class={labelClass}>Water amount</label>
					<input
						id="plant-water-amount"
						name="waterAmount"
						bind:value={waterAmount}
						maxlength="100"
						class={inputClass}
					/>
					{#if form?.errors?.waterAmount}
						<p class="text-xs text-red-700" role="alert">
							{form.errors.waterAmount}
						</p>
					{/if}
				</div>

				<div class="grid grid-cols-2 gap-3">
					<div class="flex min-w-0 flex-col gap-1.5">
						<label for="watering-frequency" class={labelClass}> Water every (days) </label>
						<input
							id="watering-frequency"
							type="number"
							name="wateringFrequencyDays"
							bind:value={wateringFrequencyDays}
							min="1"
							max="365"
							required
							class={inputClass}
						/>
						{#if form?.errors?.wateringFrequencyDays}
							<p class="text-xs text-red-700" role="alert">
								{form.errors.wateringFrequencyDays}
							</p>
						{/if}
					</div>

					<div class="flex min-w-0 flex-col gap-1.5">
						<label for="fertilizer-frequency" class={labelClass}> Fertilize every (days) </label>
						<input
							id="fertilizer-frequency"
							type="number"
							name="fertilizerFrequencyDays"
							bind:value={fertilizerFrequencyDays}
							min="1"
							max="365"
							required
							class={inputClass}
						/>
						{#if form?.errors?.fertilizerFrequencyDays}
							<p class="text-xs text-red-700" role="alert">
								{form.errors.fertilizerFrequencyDays}
							</p>
						{/if}
					</div>
				</div>
			</section>

			<button
				type="submit"
				disabled={saving}
				class="flex w-full cursor-pointer items-center justify-center gap-2
					rounded-xl bg-main-700 px-4 py-3 text-sm font-bold text-white
					shadow-sm transition hover:bg-main-800 disabled:opacity-60"
			>
				<Check size={18} />
				{saving ? 'Saving...' : 'Save changes'}
			</button>
		</form>

		<!-- Delete plant -->
		<form method="POST" action="?/delete" onsubmit={confirmDelete}>
			<button
				type="submit"
				disabled={saving}
				class="w-full cursor-pointer rounded-xl border border-red-200
					bg-red-50 px-4 py-3 text-sm font-semibold text-red-700
					transition hover:bg-red-100 disabled:opacity-60"
			>
				Delete plant
			</button>
		</form>
	{:else}
		<!-- Plant overview -->
		<section class="overflow-hidden rounded-2xl border border-main-200/70 bg-white shadow-sm">
			<div class="relative aspect-[4/3] max-h-64 w-full overflow-hidden bg-main-50">
				{#if plant.imageUrl}
					<img
						src={plant.imageUrl}
						alt={plant.name}
						class="absolute inset-0 size-full object-cover"
					/>
				{:else}
					<div
						class="absolute inset-0 flex flex-col items-center justify-center gap-2
				bg-linear-to-br from-main-50 to-main-100 text-main-500"
					>
						<Leaf size={48} strokeWidth={1.5} />
						<span class="text-sm text-main-700">No photo yet</span>
					</div>
				{/if}
			</div>

			<div class="flex flex-col gap-2 p-4">
				<h1 class="text-2xl font-extrabold tracking-tight break-words">
					{plant.name}
				</h1>

				{#if plant.species || plant.location}
					<p class="text-sm break-words text-slate-600">
						{plant.species || plant.location}

						{#if plant.species && plant.location}
							&middot; {plant.location}
						{/if}
					</p>
				{/if}

				<div
					class="flex items-center gap-1.5 text-sm font-medium
						{plant.daysLeft < 0 ? 'text-red-700' : 'text-main-700'}"
				>
					<Droplet size={16} class="shrink-0" />
					<span>{status}</span>
				</div>
			</div>
		</section>

		<!-- Care requirements -->
		<section class="grid grid-cols-2 gap-3">
			<div class="{cardClass} flex min-w-0 flex-col gap-2">
				<div class="flex items-center gap-1.5 text-xs text-main-700">
					<Sun size={18} />
					Light
				</div>

				<p class="text-sm font-semibold break-words">
					{lightOptions.find((option) => option.value === plant.lightRequirement)?.label ?? '—'}
				</p>
			</div>

			<div class="{cardClass} flex min-w-0 flex-col gap-2">
				<div class="flex items-center gap-1.5 text-xs text-main-700">
					<Droplet size={18} />
					Water amount
				</div>

				<p class="text-sm font-semibold break-words">
					{plant.waterAmount || '—'}
				</p>
			</div>
		</section>

		<!-- Watering schedule -->
		<section class="{cardClass} flex flex-col gap-3">
			<h2 class="text-lg font-bold">Watering schedule</h2>

			<dl class="divide-y divide-main-100 text-sm">
				<div class="flex items-center justify-between gap-3 py-3">
					<dt class="text-slate-600">Frequency</dt>
					<dd class="text-right font-semibold">{frequency}</dd>
				</div>

				<div class="flex items-center justify-between gap-3 py-3">
					<dt class="text-slate-600">Last watered</dt>
					<dd class="text-right font-semibold">
						{plant.wateredToday ? 'Today' : plant.lastWatered}
					</dd>
				</div>

				<div class="flex items-center justify-between gap-3 py-3">
					<dt class="text-slate-600">Next watering</dt>
					<dd class="text-right font-semibold">{plant.nextWatering}</dd>
				</div>
			</dl>

			<form
				method="POST"
				action="?/water"
				enctype="multipart/form-data"
				class="flex flex-col gap-3"
				use:enhance={() => {
					saving = true;

					return async ({ update }) => {
						try {
							await update({ reset: false });
						} finally {
							saving = false;
						}
					};
				}}
			>
				{#if !plant.wateredToday}
					<ProgressPhoto disabled={saving} referenceUrl={data.growthPhotos.at(-1)?.url || ''} />
				{/if}

				{#if form && 'error' in form && form.error}
					<p class="text-sm text-red-700" role="alert">{form.error}</p>
				{/if}

				<button
					type="submit"
					disabled={saving || plant.wateredToday}
					class="flex w-full cursor-pointer items-center justify-center gap-2
			rounded-xl bg-main-700 px-4 py-3 text-sm font-bold text-white
			transition hover:bg-main-800 active:scale-[0.98]
			disabled:cursor-not-allowed disabled:opacity-60"
				>
					<Check size={18} />
					{plant.wateredToday ? 'Watered today' : saving ? 'Saving...' : 'Mark as watered'}
				</button>
			</form>
		</section>

		{#if plant.about}
			<section class="{cardClass} flex flex-col gap-2">
				<h2 class="text-lg font-bold">About this plant</h2>

				<p class="text-sm leading-relaxed break-words whitespace-pre-wrap text-slate-600">
					{plant.about}
				</p>
			</section>
		{/if}

		<GrowthGallery photos={data.growthPhotos} />
	{/if}
</main>
