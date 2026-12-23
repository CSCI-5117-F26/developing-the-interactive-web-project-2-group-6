<script lang="ts">
	import { resolve } from '$app/paths';

	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Droplet from '@lucide/svelte/icons/droplet';
	import Leaf from '@lucide/svelte/icons/leaf';
	import Plus from '@lucide/svelte/icons/plus';

	import mascot from '#lib/assets/rootine-mascot.webp';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let firstName = $derived(data.user?.name?.trim().split(/\s+/)[0] || 'there');

	let progressPercent = $derived(
		data.totalTasks === 0
			? 0
			: Math.min(100, Math.round((data.completedCount / data.totalTasks) * 100))
	);
</script>

<main
	class="mx-auto flex max-w-md flex-col gap-6 p-4 text-main-950
		sm:max-w-2xl lg:max-w-5xl lg:px-6"
>
	<!-- Greeting -->
	<section>
		<h1 class="text-2xl font-extrabold tracking-tight break-words">Hi, {firstName}!</h1>
		<p class="mt-1 text-sm text-slate-600">Let's keep your plants growing.</p>
	</section>

	<!-- Daily care -->
	<section
		class="flex flex-col gap-5 rounded-2xl bg-linear-to-br from-main-900 to-main-700
			p-5 text-white shadow-md"
	>
		<div class="flex items-center justify-between gap-3">
			<div class="min-w-0 flex-1">
				<div class="mb-2 flex items-center gap-1.5 text-sm font-medium text-main-100">
					<Droplet size={16} />
					Today's care
				</div>

				<h2 class="text-2xl leading-tight font-extrabold tracking-tight">
					{#if data.remainingCount > 0}
						{data.remainingCount}
						{data.remainingCount === 1 ? 'plant needs' : 'plants need'} water
					{:else if data.totalPlants > 0}
						You're all caught up!
					{:else}
						Ready to grow?
					{/if}
				</h2>
			</div>

			<div
				class="flex size-20 shrink-0 items-center justify-center rounded-2xl
					bg-main-100/90 p-2 min-[375px]:size-24"
			>
				<img src={mascot} alt="" class="size-full object-contain" />
			</div>
		</div>

		<!-- Watering progress -->
		{#if data.totalTasks > 0}
			<div class="flex flex-col gap-2">
				<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
					<span class="font-medium">Today's progress</span>

					<span class="text-main-100">
						{data.completedCount} of {data.totalTasks} watered
					</span>
				</div>

				<div class="h-2 overflow-hidden rounded-full bg-white/20">
					<div
						class="h-full rounded-full bg-main-200 transition-all duration-300"
						style="width: {progressPercent}%"
						role="progressbar"
						aria-label="Today's watering progress"
						aria-valuemin="0"
						aria-valuemax={data.totalTasks}
						aria-valuenow={data.completedCount}
					></div>
				</div>
			</div>
		{:else}
			<p class="text-sm text-main-100">No watering tasks scheduled for today.</p>
		{/if}

		<a
			href={resolve('/todo')}
			class="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3
				text-sm font-bold text-main-800 transition hover:bg-main-50 active:scale-[0.98]"
		>
			View daily care
			<ArrowRight size={18} />
		</a>
	</section>

	<!-- Plant collection -->
	<section class="flex flex-col gap-3">
		<div class="flex items-center justify-between gap-3">
			<div>
				<h2 class="text-lg font-extrabold tracking-tight">Your plants</h2>

				<p class="text-xs text-slate-600">
					{data.totalPlants}
					{data.totalPlants === 1 ? 'plant' : 'plants'} in your collection
				</p>
			</div>

			<a
				href={resolve('/plants/manage')}
				class="flex shrink-0 items-center gap-1 text-sm font-semibold
					text-main-700 transition hover:text-main-900"
			>
				View all
				<ArrowRight size={16} />
			</a>
		</div>

		{#if data.plants.length > 0}
			<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{#each data.plants as plant (plant.id)}
					<a
						href={resolve('/plants/[id]', { id: plant.id })}
						class="min-w-0 overflow-hidden rounded-2xl border border-main-200/70
							bg-white shadow-sm transition hover:shadow-md active:scale-[0.98]"
					>
						{#if plant.imageUrl}
							<img
								src={plant.imageUrl}
								alt={plant.name}
								class="aspect-[4/3] w-full object-cover"
								loading="lazy"
							/>
						{:else}
							<div
								class="flex aspect-[4/3] items-center justify-center
									bg-linear-to-br from-main-50 to-main-100"
							>
								<Leaf size={36} strokeWidth={1.5} class="text-main-500" />
							</div>
						{/if}

						<div class="flex flex-col gap-1 p-3">
							<h3 class="font-bold break-words">{plant.name}</h3>

							{#if plant.location || plant.species}
								<p class="text-xs break-words text-slate-600">
									{plant.location || plant.species}
								</p>
							{/if}

							<span
								class="mt-1 flex items-center gap-1.5 text-xs font-medium
									{plant.needsWater ? 'text-main-700' : 'text-slate-600'}"
							>
								<span
									class="size-1.5 shrink-0 rounded-full
										{plant.needsWater ? 'bg-main-500' : 'bg-emerald-500'}"
								></span>

								{plant.needsWater ? 'Needs watering' : 'Up to date'}
							</span>
						</div>
					</a>
				{/each}
			</div>
		{:else}
			<div
				class="flex flex-col items-center gap-2 rounded-2xl border border-main-200/70
					bg-white p-6 text-center shadow-sm"
			>
				<Leaf size={32} class="text-main-500" />

				<h3 class="font-bold">Your garden starts here</h3>

				<p class="text-sm text-slate-600">Add your first plant to start tracking its care.</p>
			</div>
		{/if}

		<a
			href={resolve('/plants/new')}
			class="flex items-center justify-center gap-2 rounded-xl border border-dashed
				border-main-400 bg-main-50 px-4 py-3 text-sm font-semibold text-main-700
				transition hover:bg-main-100 active:scale-[0.98]"
		>
			<Plus size={18} />
			Add a plant
		</a>
	</section>
</main>
