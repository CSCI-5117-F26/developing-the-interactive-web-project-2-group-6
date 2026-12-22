<script lang="ts">
	import { resolve } from '$app/paths';

	import Plus from '@lucide/svelte/icons/plus';
	import Leaf from '@lucide/svelte/icons/leaf';
	import Droplet from '@lucide/svelte/icons/droplet';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function status(days: number) {
		if (days < 0) return `Overdue by ${days === -1 ? '1 day' : `${-days} days`}`;
		if (days === 0) return 'Water needed today';
		if (days === 1) return 'Water needed tomorrow';
		return `Water needed in ${days} days`;
	}
</script>

<main
	class="mx-auto flex max-w-md flex-col gap-4 p-4 text-main-950
		sm:max-w-2xl lg:max-w-5xl lg:px-6"
>
	<!-- Page heading -->
	<header class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-extrabold tracking-tight">Your plants</h1>

			<p class="mt-1 text-sm text-slate-600">
				{data.plants.length}
				{data.plants.length === 1 ? 'plant' : 'plants'} in your collection
			</p>
		</div>

		<a
			href={resolve('/plants/new')}
			class="flex shrink-0 items-center justify-center gap-1.5 rounded-xl
				bg-main-700 px-3 py-3 text-sm font-semibold text-white shadow-sm
				transition hover:bg-main-800 active:scale-[0.98]"
		>
			<Plus size={18} />
			Add plant
		</a>
	</header>

	<!-- Plant collection -->
	{#if data.plants.length > 0}
		<ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
			{#each data.plants as plant (plant.id)}
				<li>
					<a
						href={resolve('/plants/[id]', { id: plant.id })}
						class="flex items-center gap-3 rounded-2xl border border-main-200/70
							bg-white p-3 shadow-sm transition hover:shadow-md active:scale-[0.98]"
					>
						{#if plant.imageUrl}
							<img
								src={plant.imageUrl}
								alt={plant.name}
								class="size-20 shrink-0 rounded-xl object-cover"
								loading="lazy"
							/>
						{:else}
							<div
								class="flex size-20 shrink-0 items-center justify-center rounded-xl
									bg-linear-to-br from-main-50 to-main-100"
							>
								<Leaf size={28} strokeWidth={1.5} class="text-main-500" />
							</div>
						{/if}

						<div class="flex min-w-0 flex-1 flex-col gap-1">
							<h2 class="font-bold break-words">{plant.name}</h2>

							{#if plant.species || plant.location}
								<p class="text-xs break-words text-slate-600">
									{plant.species || plant.location}
									{#if plant.species && plant.location}
										&middot; {plant.location}
									{/if}
								</p>
							{/if}

							<div
								class="mt-1 flex items-center gap-1 text-xs font-medium
									{plant.daysLeft < 0 ? 'text-red-700' : plant.daysLeft === 0 ? 'text-main-700' : 'text-slate-600'}"
							>
								<Droplet size={14} class="shrink-0" />
								<span>{status(plant.daysLeft)}</span>
							</div>
						</div>

						<ChevronRight size={18} class="shrink-0 text-slate-400" />
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<!-- Empty collection -->
		<section
			class="flex flex-col items-center gap-3 rounded-2xl border border-main-200/70
				bg-white p-8 text-center shadow-sm"
		>
			<div class="flex size-16 items-center justify-center rounded-2xl bg-main-100">
				<Leaf size={32} strokeWidth={1.5} class="text-main-600" />
			</div>

			<h2 class="text-lg font-extrabold tracking-tight">Your garden starts here</h2>

			<p class="text-sm text-slate-600">
				Add your first plant to start tracking its watering schedule and growth.
			</p>
		</section>
	{/if}
</main>
