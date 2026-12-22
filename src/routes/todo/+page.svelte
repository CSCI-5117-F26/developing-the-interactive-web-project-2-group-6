<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	import Droplet from '@lucide/svelte/icons/droplet';
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import Leaf from '@lucide/svelte/icons/leaf';
	import Check from '@lucide/svelte/icons/check';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';

	import ProgressPhoto from '#lib/components/ProgressPhoto.svelte';
	import mascot from '#lib/assets/rootine-mascot.webp';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let currentPlant = $derived(data.queue[0]);
	let submitting = $state(false);

	let progressPercent = $derived(
		data.totalTasks === 0
			? 0
			: Math.min(100, Math.round((data.completedCount / data.totalTasks) * 100))
	);
</script>

<main
	class="mx-auto flex max-w-md flex-col gap-4 p-4 text-main-950
		sm:max-w-xl lg:max-w-3xl lg:px-6"
>
	<!-- Page heading -->
	<section>
		<h1 class="text-2xl font-extrabold tracking-tight">Daily care</h1>

		<p class="mt-1 text-sm text-slate-600">
			{#if data.remainingCount > 0}
				{data.remainingCount}
				{data.remainingCount === 1 ? 'plant still needs' : 'plants still need'} care today
			{:else}
				No watering tasks remaining today.
			{/if}
		</p>
	</section>

	<!-- Watering progress -->
	{#if data.totalTasks > 0}
		<section
			class="flex flex-col gap-2 rounded-2xl border border-main-200/70
				bg-white p-4 shadow-sm"
		>
			<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
				<span class="font-semibold text-main-900">Today's progress</span>

				<span class="font-medium text-main-700">
					{data.completedCount} of {data.totalTasks} watered
				</span>
			</div>

			<div class="h-2 overflow-hidden rounded-full bg-main-100">
				<div
					class="h-full rounded-full bg-linear-to-r from-main-600 to-main-400
						transition-all duration-300"
					style="width: {progressPercent}%"
					role="progressbar"
					aria-label="Today's watering progress"
					aria-valuemin="0"
					aria-valuemax={data.totalTasks}
					aria-valuenow={data.completedCount}
				></div>
			</div>
		</section>
	{/if}

	<!-- Current plant -->
	{#if currentPlant}
		<section class="overflow-hidden rounded-2xl border border-main-200/70 bg-white shadow-sm">
			<div class="relative aspect-[4/3] max-h-64 w-full overflow-hidden bg-main-50">
				{#if currentPlant.imageUrl}
					<img
						src={currentPlant.imageUrl}
						alt={currentPlant.name}
						class="absolute inset-0 size-full object-cover"
					/>
				{:else}
					<div
						class="absolute inset-0 flex flex-col items-center justify-center gap-2
							bg-linear-to-br from-main-50 to-main-100 text-main-500"
					>
						<Leaf size={48} strokeWidth={1.5} />
						<span class="text-sm text-main-700">No photo available</span>
					</div>
				{/if}
			</div>

			<div class="flex flex-col gap-4 p-4">
				<h2 class="text-xl font-extrabold tracking-tight break-words">
					{currentPlant.name}
				</h2>

				<!-- Care information -->
				<div class="grid grid-cols-2 gap-2">
					<div class="flex flex-col gap-1 rounded-xl bg-main-50 p-3">
						<div class="flex items-center gap-1.5 text-xs text-main-700">
							<Droplet size={15} />
							Watering
						</div>

						<p class="text-sm font-semibold">
							Every {currentPlant.frequencyDays}
							{currentPlant.frequencyDays === 1 ? 'day' : 'days'}
						</p>
					</div>

					<div class="flex flex-col gap-1 rounded-xl bg-main-50 p-3">
						<div class="flex items-center gap-1.5 text-xs text-main-700">
							<CalendarDays size={15} />
							Last watered
						</div>

						<p class="text-sm font-semibold">{currentPlant.lastWatered}</p>
					</div>
				</div>

				<!-- Watering controls -->
				<div class="flex flex-col gap-2">
					{#key currentPlant.id}
						<form
							method="POST"
							action="?/water"
							enctype="multipart/form-data"
							class="flex flex-col gap-3"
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
							<input type="hidden" name="plantId" value={currentPlant.id} />

							<ProgressPhoto disabled={submitting} referenceUrl={data.referenceUrl} />

							<button
								type="submit"
								disabled={submitting}
								class="flex w-full cursor-pointer items-center justify-center gap-2
									rounded-xl bg-main-700 px-4 py-3 text-sm font-bold text-white
									shadow-sm transition hover:bg-main-800 active:scale-[0.98]
									disabled:cursor-not-allowed disabled:opacity-60"
							>
								<Check size={18} />
								{submitting ? 'Saving...' : 'Mark as watered'}
							</button>
						</form>
					{/key}

					<form
						method="POST"
						action="?/skip"
						use:enhance={() => {
							submitting = true;

							return async ({ update }) => {
								try {
									await update();
								} finally {
									submitting = false;
								}
							};
						}}
					>
						<input type="hidden" name="plantId" value={currentPlant.id} />

						<button
							type="submit"
							disabled={submitting}
							class="flex w-full cursor-pointer items-center justify-center
								gap-2 rounded-xl border border-main-200 px-4 py-3
								text-sm font-semibold text-main-700 transition
								hover:bg-main-50 active:scale-[0.98] disabled:opacity-60"
						>
							Skip for now
							<ArrowRight size={16} />
						</button>
					</form>
				</div>
			</div>
		</section>
	{:else}
		<!-- Completion state -->
		<section
			class="flex flex-col items-center gap-4 rounded-2xl border border-main-200/70
				bg-white p-6 text-center shadow-sm"
		>
			<div class="flex size-28 items-center justify-center rounded-2xl bg-main-100 p-3">
				<img src={mascot} alt="" class="size-full object-contain" />
			</div>

			<div class="flex flex-col gap-2">
				{#if data.remainingCount > 0}
					<h2 class="text-xl font-extrabold tracking-tight">That's all for now!</h2>

					<p class="text-sm text-slate-600">Skipped plants will be available tomorrow.</p>
				{:else}
					<h2 class="text-xl font-extrabold tracking-tight">You're all caught up!</h2>

					<p class="text-sm text-slate-600">
						{#if data.completedCount > 0}
							Great job taking care of your plants today.
						{:else}
							Your plants don't need watering right now.
						{/if}
					</p>
				{/if}
			</div>

			<a
				href={resolve('/')}
				class="flex w-full items-center justify-center gap-2 rounded-xl
					bg-main-700 px-4 py-3 text-sm font-semibold text-white
					transition hover:bg-main-800 active:scale-[0.98]"
			>
				Back to home
				<ArrowRight size={18} />
			</a>
		</section>
	{/if}
</main>

{#if form?.error}
	<div
		class="fixed right-4 left-4 z-40 mx-auto max-w-md rounded-xl border border-red-200
			bg-red-50 p-3 text-sm text-red-800 shadow-md"
		style="bottom: calc(5rem + env(safe-area-inset-bottom));"
		role="alert"
	>
		{form.error}
	</div>
{/if}
