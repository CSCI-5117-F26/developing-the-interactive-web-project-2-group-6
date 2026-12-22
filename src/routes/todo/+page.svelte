<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let currentPlant = $derived(data.queue[0]);

	let progressPercent = $derived(
		data.totalTasks === 0
			? 0
			: Math.min(100, Math.round((data.completedCount / data.totalTasks) * 100))
	);
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-green-950">
	<!-- Page heading -->
	<section>
		<h1 class="text-2xl font-bold tracking-tight">Daily care</h1>

		<p class="mt-1 text-sm text-slate-600">
			{#if data.remainingCount > 0}
				{data.remainingCount}
				{data.remainingCount === 1 ? 'plant still needs' : 'plants still need'} care today
			{:else}
				All plants are cared for today!
			{/if}
		</p>
	</section>

	<!-- Watering progress -->
	{#if data.totalTasks > 0}
		<section class="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
			<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
				<span class="font-semibold text-green-900">Today's progress</span>

				<span class="font-medium text-green-700">
					{data.completedCount} of {data.totalTasks} watered
				</span>
			</div>

			<div class="h-2 overflow-hidden rounded-full bg-green-100">
				<div
					class="h-full rounded-full bg-green-600 transition-all duration-300"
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
		<section class="overflow-hidden rounded-xl bg-white shadow-sm">
			{#if currentPlant.imageUrl}
				<img
					src={currentPlant.imageUrl}
					alt={currentPlant.name}
					class="h-52 w-full bg-green-50 object-cover"
				/>
			{:else}
				<div class="flex h-52 items-center justify-center bg-green-50 text-sm text-green-700">
					No photo available
				</div>
			{/if}

			<div class="flex flex-col gap-4 p-4">
				<div>
					<h2 class="text-lg font-bold text-green-900">{currentPlant.name}</h2>

					<p class="text-sm text-green-700">
						Water every {currentPlant.frequencyDays}
						{currentPlant.frequencyDays === 1 ? 'day' : 'days'}
					</p>

					<p class="text-xs text-green-600">
						Last watered: {currentPlant.lastWatered}
					</p>
				</div>

				<!-- Watering controls -->
				<div class="flex flex-col gap-2">
					<form method="POST" action="?/water" use:enhance>
						<input type="hidden" name="plantId" value={currentPlant.id} />

						<button
							class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3
								text-sm font-semibold text-white shadow-sm transition
								hover:bg-green-700 active:translate-y-0.5"
						>
							Mark as watered
						</button>
					</form>

					<form method="POST" action="?/skip" use:enhance>
						<input type="hidden" name="plantId" value={currentPlant.id} />

						<button
							class="w-full cursor-pointer py-1 text-center text-sm font-medium
								text-green-700 hover:text-green-900"
						>
							Skip for now &rarr;
						</button>
					</form>
				</div>
			</div>
		</section>
	{:else}
		<!-- Completion state -->
		<section class="rounded-xl bg-white p-8 text-center shadow-sm">
			{#if data.remainingCount > 0}
				<p class="text-base font-bold text-green-900">No more plants to water right now.</p>

				<p class="mt-1 text-sm text-green-700">Skipped plants will be available tomorrow.</p>
			{:else}
				<p class="text-base font-bold text-green-900">You're all caught up!</p>

				<p class="mt-1 text-sm text-green-700">Great job taking care of your plants today.</p>
			{/if}
		</section>
	{/if}
</main>

{#if form?.error}
	<div
		class="fixed right-4 left-4 mx-auto max-w-md rounded-xl bg-red-50 p-3
			text-sm text-red-800 shadow"
		style="bottom: calc(5rem + env(safe-area-inset-bottom));"
		role="alert"
	>
		{form.error}
	</div>
{/if}
