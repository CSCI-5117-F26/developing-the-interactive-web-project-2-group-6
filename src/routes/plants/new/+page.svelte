<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { onDestroy, untrack } from 'svelte';

	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Camera from '@lucide/svelte/icons/camera';
	import Plus from '@lucide/svelte/icons/plus';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';

	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	const initialValues = untrack(() => form?.values);

	const lightOptions = [
		{ value: 'bright_direct', label: 'Bright direct' },
		{ value: 'bright_indirect', label: 'Bright indirect' },
		{ value: 'indirect', label: 'Indirect' },
		{ value: 'low_light', label: 'Low light' }
	];

	const inputClass =
		'w-full min-w-0 rounded-xl border border-main-200 bg-main-50/50 px-3 py-3 text-base text-main-950 outline-none placeholder:text-slate-400 focus:border-main-500 focus:ring-2 focus:ring-main-200';

	const labelClass = 'text-sm font-semibold text-main-900';

	const cardClass = 'rounded-2xl border border-main-200/70 bg-white p-4 shadow-sm';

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

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-main-950">
	<!-- Page navigation -->
	<a
		href={resolve('/plants/manage')}
		class="flex items-center gap-2 text-sm font-semibold text-main-700
			transition hover:text-main-900"
	>
		<ArrowLeft size={18} />
		Your plants
	</a>

	<h1 class="text-2xl font-extrabold tracking-tight">Add a plant</h1>

	<form
		method="POST"
		enctype="multipart/form-data"
		class="flex flex-col gap-4"
		use:enhance={() => {
			submitting = true;

			return async ({ update }) => {
				try {
					await update({ reset: false });
				} finally {
					submitting = false;
				}
			};
		}}
	>
		<!-- Plant photo -->
		<section class="{cardClass} flex flex-col gap-3">
			<h2 class="text-lg font-bold">Plant photo</h2>

			<div
				class="relative aspect-[4/3] max-h-64 w-full overflow-hidden rounded-xl
					border border-dashed border-main-400 bg-main-50"
			>
				{#if imagePreviewUrl}
					<img
						src={imagePreviewUrl}
						alt="Plant preview"
						class="absolute inset-0 size-full object-cover"
					/>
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
					class="absolute inset-0 flex cursor-pointer flex-col items-center
						justify-center gap-2 text-main-700 transition hover:bg-main-100/30
						focus-visible:outline-2 focus-visible:outline-offset-[-4px]
						focus-visible:outline-main-600"
				>
					<span class="rounded-2xl bg-white/95 p-3 shadow-sm">
						<Camera size={28} strokeWidth={1.8} />
					</span>

					<span class="rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold">
						{imagePreviewUrl ? 'Change photo' : 'Add a photo'}
					</span>

					{#if !imagePreviewUrl}
						<span class="text-xs text-slate-600">Optional</span>
					{/if}
				</button>
			</div>

			<p id="plant-image-help" class="text-xs leading-relaxed text-slate-600">
				JPG, PNG, or WebP up to 4 MB. Uploaded photos are public to anyone with their URL.
			</p>

			{#if form?.errors?.image}
				<p id="plant-image-error" class="text-xs text-red-700" role="alert">
					{form.errors.image}
				</p>
			{/if}
		</section>

		<!-- Plant information -->
		<section class="{cardClass} flex flex-col gap-4">
			<h2 class="text-lg font-bold">Plant information</h2>

			<div class="flex flex-col gap-1.5">
				<label for="plant-name" class={labelClass}>Name</label>

				<input
					id="plant-name"
					type="text"
					name="name"
					bind:value={name}
					placeholder="Name your plant"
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
				<label for="plant-species" class={labelClass}>
					Species <span class="font-normal text-slate-500">(optional)</span>
				</label>

				<input
					id="plant-species"
					type="text"
					name="species"
					bind:value={species}
					placeholder="e.g. Monstera deliciosa"
					maxlength="100"
					class={inputClass}
				/>

				{#if form?.errors?.species}
					<p class="text-xs text-red-700" role="alert">{form.errors.species}</p>
				{/if}
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="plant-location" class={labelClass}>
					Location <span class="font-normal text-slate-500">(optional)</span>
				</label>

				<input
					id="plant-location"
					type="text"
					name="location"
					bind:value={location}
					maxlength="100"
					placeholder="e.g. Living room"
					class={inputClass}
				/>

				{#if form?.errors?.location}
					<p class="text-xs text-red-700" role="alert">{form.errors.location}</p>
				{/if}
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="plant-about" class={labelClass}>
					About <span class="font-normal text-slate-500">(optional)</span>
				</label>

				<textarea
					id="plant-about"
					name="about"
					bind:value={about}
					maxlength="1000"
					rows="3"
					placeholder="Notes about your plant"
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
				<label for="plant-water-amount" class={labelClass}>
					Water amount <span class="font-normal text-slate-500">(optional)</span>
				</label>

				<input
					id="plant-water-amount"
					type="text"
					name="waterAmount"
					bind:value={waterAmount}
					maxlength="100"
					placeholder="e.g. 1 cup"
					class={inputClass}
				/>

				{#if form?.errors?.waterAmount}
					<p class="text-xs text-red-700" role="alert">{form.errors.waterAmount}</p>
				{/if}
			</div>

			<!-- Watering and fertilizer schedules -->
			<div class="divide-y divide-main-200 overflow-hidden rounded-xl border border-main-200">
				<div>
					<input type="hidden" name="wateringFrequencyDays" value={wateringDays} />

					<button
						type="button"
						onclick={() => (picker = 'watering')}
						class="flex w-full cursor-pointer items-center justify-between gap-2
							bg-main-50/50 px-3 py-4 text-left text-sm transition hover:bg-main-100"
					>
						<span class="font-semibold">Watering schedule</span>

						<span class="flex items-center gap-1 text-right font-medium text-main-700">
							{frequencyLabel(wateringDays)}
							<ChevronRight size={16} class="shrink-0" />
						</span>
					</button>

					{#if form?.errors?.watering}
						<p class="px-3 pb-2 text-xs text-red-700" role="alert">
							{form.errors.watering}
						</p>
					{/if}
				</div>

				<div>
					<input type="hidden" name="fertilizerFrequencyDays" value={fertilizerDays} />

					<button
						type="button"
						onclick={() => (picker = 'fertilizer')}
						class="flex w-full cursor-pointer items-center justify-between gap-2
							bg-main-50/50 px-3 py-4 text-left text-sm transition hover:bg-main-100"
					>
						<span class="font-semibold">Fertilizer schedule</span>

						<span class="flex items-center gap-1 text-right font-medium text-main-700">
							{frequencyLabel(fertilizerDays)}
							<ChevronRight size={16} class="shrink-0" />
						</span>
					</button>

					{#if form?.errors?.fertilizer}
						<p class="px-3 pb-2 text-xs text-red-700" role="alert">
							{form.errors.fertilizer}
						</p>
					{/if}
				</div>
			</div>

			<!-- Light requirement -->
			<fieldset class="flex flex-col gap-2">
				<legend class="{labelClass} pb-2">Light requirement</legend>

				<div class="grid grid-cols-2 gap-2">
					{#each lightOptions as option (option.value)}
						<label
							class="flex cursor-pointer items-center justify-center rounded-xl border
								px-3 py-3 text-center text-sm font-semibold transition
								focus-within:ring-2 focus-within:ring-main-400
								{light === option.value
								? 'border-main-700 bg-main-700 text-white'
								: 'border-main-200 bg-main-50 text-main-900 hover:bg-main-100'}"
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
					<p class="text-xs text-red-700" role="alert">{form.errors.light}</p>
				{/if}
			</fieldset>
		</section>

		<button
			type="submit"
			disabled={submitting}
			class="flex w-full cursor-pointer items-center justify-center gap-2
				rounded-xl bg-main-700 px-4 py-3 text-sm font-bold text-white
				shadow-sm transition hover:bg-main-800 active:scale-[0.98]
				disabled:cursor-not-allowed disabled:opacity-60"
		>
			<Plus size={18} />
			{submitting ? 'Adding...' : 'Add plant'}
		</button>
	</form>
</main>

<!-- Schedule picker -->
{#if picker}
	<div class="fixed inset-0 z-60 flex items-end justify-center bg-black/40">
		<button
			type="button"
			aria-label="Close picker"
			class="absolute inset-0 cursor-default"
			onclick={() => (picker = null)}
		></button>

		<div
			class="relative w-full max-w-md rounded-t-3xl bg-white p-4 shadow-xl"
			style="padding-bottom: calc(1rem + env(safe-area-inset-bottom));"
			role="dialog"
			aria-modal="true"
			aria-label={picker === 'watering' ? 'Watering schedule' : 'Fertilizer schedule'}
		>
			<div class="mb-4 flex justify-center">
				<div class="h-1 w-10 rounded-full bg-main-200"></div>
			</div>

			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 class="text-lg font-extrabold text-main-950">
					{picker === 'watering' ? 'Watering schedule' : 'Fertilizer schedule'}
				</h2>

				<button
					type="button"
					onclick={() => (picker = null)}
					class="cursor-pointer text-sm font-semibold text-main-700"
				>
					Cancel
				</button>
			</div>

			<div
				role="listbox"
				aria-label="Schedule frequency"
				use:scrollToSelected
				class="flex h-56 snap-y snap-mandatory flex-col overflow-y-auto rounded-xl bg-main-50"
			>
				{#each pickerOptions as days (days)}
					<button
						type="button"
						role="option"
						aria-selected={days === pickerValue}
						onclick={() => choose(days)}
						class="shrink-0 cursor-pointer snap-center rounded-xl px-4 py-3
							text-center text-sm transition hover:bg-main-100
							{days === pickerValue ? 'bg-main-700 font-bold text-white hover:bg-main-800' : 'text-main-700'}"
					>
						{frequencyLabel(days)}
					</button>
				{/each}
			</div>
		</div>
	</div>
{/if}
