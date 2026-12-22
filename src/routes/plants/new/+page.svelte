<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { onDestroy, untrack } from 'svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	const initialValues = untrack(() => form?.values);

	const lightOptions = [
		{ value: 'bright_direct', label: 'Bright direct' },
		{ value: 'bright_indirect', label: 'Bright indirect' },
		{ value: 'indirect', label: 'Indirect' },
		{ value: 'low_light', label: 'Low light' }
	];

	function frequencyLabel(days: number) {
		if (days === 1) return 'Every day';
		if (days === 7) return 'Every week';
		if (days % 7 === 0 && days <= 28) return `Every ${days / 7} weeks`;
		if (days === 30) return 'Every month';
		return `Every ${days} days`;
	}

	const wateringOptions = Array.from({ length: 30 }, (_, i) => i + 1);
	const fertilizerOptions = Array.from({ length: 90 }, (_, i) => i + 1);

	let name = $state(initialValues?.name ?? '');
	let species = $state(initialValues?.species ?? '');
	let waterAmount = $state(initialValues?.waterAmount ?? '');
	let location = $state(initialValues?.location ?? '');
	let about = $state(initialValues?.about ?? '');
	let imagePreviewUrl = $state('');
	let imageInput = $state<HTMLInputElement>();
	let light = $state(initialValues?.lightRequirement || 'bright_direct');
	let wateringDays = $state(Number(initialValues?.wateringFrequencyDays) || 3);
	let fertilizerDays = $state(Number(initialValues?.fertilizerFrequencyDays) || 7);
	let submitting = $state(false);

	function updateImagePreview(event: Event) {
		const input = event.currentTarget;
		if (!(input instanceof HTMLInputElement)) return;

		if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
		const image = input.files?.[0];
		imagePreviewUrl = image ? URL.createObjectURL(image) : '';
	}

	onDestroy(() => {
		if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
	});

	let picker = $state<null | 'watering' | 'fertilizer'>(null);
	let pickerOptions = $derived(picker === 'watering' ? wateringOptions : fertilizerOptions);
	let pickerValue = $derived(picker === 'watering' ? wateringDays : fertilizerDays);

	function choose(days: number) {
		if (picker === 'watering') wateringDays = days;
		else if (picker === 'fertilizer') fertilizerDays = days;
		picker = null;
	}

	function scrollToSelected(node: HTMLElement) {
		node.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' });
	}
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
		<h1 class="text-base font-bold text-green-900">Add a new plant</h1>
		<span class="size-9"></span>
	</header>
	<form
		method="POST"
		enctype="multipart/form-data"
		class="flex flex-col gap-4"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		<div class="relative h-52 overflow-hidden rounded-xl bg-white text-green-700 shadow-sm">
			{#if imagePreviewUrl}
				<img src={imagePreviewUrl} alt="Plant preview" class="h-full w-full object-cover" />
			{/if}
			<input
				bind:this={imageInput}
				id="plant-image"
				type="file"
				name="image"
				accept="image/jpeg,image/png,image/webp"
				onchange={updateImagePreview}
				class="hidden"
				aria-label="Upload plant photo"
			/>
			<button
				type="button"
				onclick={() => imageInput?.click()}
				aria-label="Choose a plant photo"
				aria-describedby={form?.errors?.image
					? 'plant-image-help plant-image-error'
					: 'plant-image-help'}
				class="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 text-sm text-green-800 transition hover:bg-green-50/50 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-green-600"
			>
				<span class="rounded-full bg-white/90 p-3 shadow-sm">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="size-7"
						aria-hidden="true"
					>
						<path
							d="M14 4h-4L8 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2-3Z"
						/>
						<circle cx="12" cy="13" r="3" />
					</svg>
				</span>
				<span class="rounded-full bg-white/90 px-3 py-1 shadow-sm">
					{imagePreviewUrl ? 'Change photo' : 'Add a photo'}
				</span>
			</button>
		</div>
		<p id="plant-image-help" class="px-1 text-xs text-green-700">
			JPG, PNG, or WebP up to 4 MB. Uploaded photos are public to anyone with their URL.
		</p>
		{#if form?.errors?.image}
			<p id="plant-image-error" class="px-1 text-xs text-red-600" role="alert">
				{form.errors.image}
			</p>
		{/if}

		<section class="flex flex-col gap-1">
			<input
				type="text"
				name="name"
				bind:value={name}
				placeholder="Name your plant"
				maxlength="60"
				required
				aria-invalid={form?.errors?.name ? 'true' : undefined}
				class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
			/>
			{#if form?.errors?.name}
				<p class="px-1 text-xs text-red-600">{form.errors.name}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<label for="plant-species" class="px-1 text-sm font-semibold text-green-900">
				Species <span class="font-normal text-green-700">(optional)</span>
			</label>
			<input
				id="plant-species"
				type="text"
				name="species"
				bind:value={species}
				maxlength="100"
				class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
			/>
			{#if form?.errors?.species}
				<p class="px-1 text-xs text-red-600" role="alert">{form.errors.species}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<label for="plant-water-amount" class="px-1 text-sm font-semibold text-green-900">
				Water amount <span class="font-normal text-green-700">(optional)</span>
			</label>
			<input
				id="plant-water-amount"
				type="text"
				name="waterAmount"
				bind:value={waterAmount}
				maxlength="100"
				placeholder="e.g. 1 cup"
				class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
			/>
			{#if form?.errors?.waterAmount}
				<p class="px-1 text-xs text-red-600" role="alert">{form.errors.waterAmount}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<label for="plant-location" class="px-1 text-sm font-semibold text-green-900">
				Location <span class="font-normal text-green-700">(optional)</span>
			</label>
			<input
				id="plant-location"
				type="text"
				name="location"
				bind:value={location}
				maxlength="100"
				placeholder="e.g. Living room"
				class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
			/>
			{#if form?.errors?.location}
				<p class="px-1 text-xs text-red-600" role="alert">{form.errors.location}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<label for="plant-about" class="px-1 text-sm font-semibold text-green-900">
				About <span class="font-normal text-green-700">(optional)</span>
			</label>
			<textarea
				id="plant-about"
				name="about"
				bind:value={about}
				maxlength="1000"
				rows="4"
				placeholder="Notes about your plant"
				class="w-full resize-y rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
			></textarea>
			{#if form?.errors?.about}
				<p class="px-1 text-xs text-red-600" role="alert">{form.errors.about}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<input type="hidden" name="wateringFrequencyDays" value={wateringDays} />
			<button
				type="button"
				onclick={() => (picker = 'watering')}
				class="flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3 text-left text-sm shadow-sm active:translate-y-0.5"
			>
				<span class="text-green-900">Watering schedule</span>
				<span class="font-medium text-green-700">{frequencyLabel(wateringDays)}</span>
			</button>
			{#if form?.errors?.watering}
				<p class="px-1 text-xs text-red-600">{form.errors.watering}</p>
			{/if}
		</section>

		<section class="flex flex-col gap-1">
			<input type="hidden" name="fertilizerFrequencyDays" value={fertilizerDays} />
			<button
				type="button"
				onclick={() => (picker = 'fertilizer')}
				class="flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3 text-left text-sm shadow-sm active:translate-y-0.5"
			>
				<span class="text-green-900">Fertilizer schedule</span>
				<span class="font-medium text-green-700">{frequencyLabel(fertilizerDays)}</span>
			</button>
			{#if form?.errors?.fertilizer}
				<p class="px-1 text-xs text-red-600">{form.errors.fertilizer}</p>
			{/if}
		</section>

		<fieldset class="flex flex-col gap-2">
			<legend class="px-1 pb-1 text-sm font-semibold text-green-900">
				{lightOptions.find((o) => o.value === light)?.label} light
			</legend>
			<div class="grid grid-cols-2 gap-2">
				{#each lightOptions as option (option.value)}
					<label
						class="cursor-pointer rounded-xl px-3 py-2.5 text-center text-sm font-medium shadow-sm transition active:translate-y-0.5 {light ===
						option.value
							? 'bg-green-600 text-white'
							: 'bg-white text-green-900 hover:bg-green-50'}"
					>
						<input
							type="radio"
							name="lightRequirement"
							value={option.value}
							bind:group={light}
							class="sr-only"
						/>
						{option.label}
					</label>
				{/each}
			</div>
			{#if form?.errors?.light}
				<p class="px-1 text-xs text-red-600">{form.errors.light}</p>
			{/if}
		</fieldset>

		<button
			type="submit"
			disabled={submitting}
			class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
		>
			{submitting ? 'Adding...' : 'Add plant'}
		</button>
	</form>
</main>

{#if picker}
	<div class="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
		<button
			type="button"
			aria-label="Close picker"
			class="absolute inset-0 cursor-default"
			onclick={() => (picker = null)}
		></button>

		<div class="relative w-full max-w-md rounded-t-2xl bg-white p-4 shadow-xl">
			<div class="mb-2 flex items-center justify-between">
				<h2 class="text-base font-bold text-green-900">
					{picker === 'watering' ? 'Watering schedule' : 'Fertilizer schedule'}
				</h2>
				<button
					type="button"
					onclick={() => (picker = null)}
					class="cursor-pointer text-sm font-medium text-green-700"
				>
					Cancel
				</button>
			</div>

			<div
				role="listbox"
				use:scrollToSelected
				class="flex h-56 snap-y snap-mandatory flex-col overflow-y-auto rounded-xl bg-green-50"
			>
				{#each pickerOptions as days (days)}
					<button
						type="button"
						role="option"
						aria-selected={days === pickerValue}
						onclick={() => choose(days)}
						class="shrink-0 cursor-pointer snap-center px-4 py-3 text-center text-sm {days ===
						pickerValue
							? 'font-bold text-green-900'
							: 'text-green-700/70'}"
					>
						{frequencyLabel(days)}
					</button>
				{/each}
			</div>
		</div>
	</div>
{/if}
