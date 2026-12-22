<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let firstName = $derived(data.user?.name?.trim().split(/\s+/)[0] || 'there');

	let progressPercent = $derived(
		data.totalTasks === 0
			? 0
			: Math.min(100, Math.round((data.completedCount / data.totalTasks) * 100))
	);
</script>

<main class="mx-auto flex max-w-md flex-col gap-6 p-4 text-green-950">
	<!-- Greeting -->
	<section>
		<h1 class="text-2xl font-bold tracking-tight">Hi, {firstName}!</h1>
		<p class="mt-1 text-sm text-slate-600">Let's keep your plants growing.</p>
	</section>

	<!-- Daily care -->
	<section class="flex flex-col gap-3">
		<h2 class="text-lg font-bold">Today's care</h2>

		<div class="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm">
			<div>
				<h3 class="text-base font-bold">Watering reminder</h3>

				<p class="text-sm text-green-700">
					{#if data.remainingCount > 0}
						{data.remainingCount}
						{data.remainingCount === 1 ? 'plant needs' : 'plants need'} watering today
					{:else if data.totalPlants > 0}
						You're all caught up!
					{:else}
						Add a plant to start tracking its care.
					{/if}
				</p>
			</div>

			<!-- Watering progress -->
			{#if data.totalTasks > 0}
				<div class="flex flex-col gap-2">
					<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
						<span class="font-medium">Today's progress</span>

						<span class="text-green-700">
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
				</div>
			{/if}

			<a
				href={resolve('/todo')}
				class="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3
					text-sm font-semibold text-white shadow-sm transition hover:bg-green-700
					active:translate-y-0.5"
			>
				View daily care
				<span aria-hidden="true">&rarr;</span>
			</a>
		</div>
	</section>

	<!-- Plant collection -->
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between gap-3">
			<div>
				<h2 class="text-lg font-bold">Your plants</h2>

				<p class="text-xs text-slate-600">
					{data.totalPlants} {data.totalPlants === 1 ? 'plant' : 'plants'} in your collection
				</p>
			</div>

			<a
				href={resolve('/plants/manage')}
				class="text-sm font-semibold text-green-700 hover:text-green-900"
			>
				View all &rarr;
			</a>
		</div>

		<a
			href={resolve('/plants/new')}
			class="flex items-center justify-center gap-2 rounded-xl bg-white p-4
				text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50"
		>
			<span aria-hidden="true">+</span>
			Add a plant
		</a>
	</section>
</main>