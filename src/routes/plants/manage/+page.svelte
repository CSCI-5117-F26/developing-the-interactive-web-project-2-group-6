<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function status(days: number) {
		if (days < 0) return `Watering overdue by ${days === -1 ? '1 day' : `${-days} days`}`;
		if (days === 0) return 'Water needed today';
		if (days === 1) return 'Water needed tomorrow';
		return `Water needed in ${days} days`;
	}
</script>

<main class="mx-auto flex max-w-md flex-col gap-4 p-4 text-green-950">
	<header class="flex items-center justify-between">
		<a
			href="/"
			aria-label="Go back"
			class="flex size-9 items-center justify-center rounded-xl bg-white text-lg font-bold text-green-900 shadow-sm active:translate-y-0.5"
		>
			&lsaquo;
		</a>
		<h1 class="text-base font-bold text-green-900">Manage Plants</h1>
		<span class="size-9"></span>
	</header>

	{#if data.plants.length === 0}
		<div class="flex flex-col items-center gap-1 rounded-xl bg-white p-8 text-center shadow-sm">
			<p class="text-sm text-green-800">No plants added yet.</p>
			<a
				href={resolve('/plants/new')}
				class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
			>
				Add plant
			</a>
		</div>
	{:else}
		<ul class="flex flex-col gap-1">
			{#each data.plants as plant (plant.id)}
				<li>
					<a
						href={resolve('/plants/[id]', { id: plant.id })}
						class="flex items-center gap-2 rounded-xl bg-white p-3 shadow-sm active:translate-y-0.5"
					>
						{#if plant.imageUrl}
							<img src={plant.imageUrl} alt="" class="size-16 shrink-0 rounded-lg object-cover" />
						{:else}
							<div class="size-16 shrink-0 rounded-lg bg-green-50"></div>
						{/if}
						<div class="min-w-0 flex-1">
							<h2 class="truncate text-sm font-bold text-green-900">{plant.name}</h2>
							<p class="truncate text-xs text-green-700">
								{plant.species || plant.location}
							</p>
							<p
								class="mt-1 text-xs font-medium {plant.daysLeft < 0
									? 'text-red-600'
									: 'text-green-600'}"
							>
								{status(plant.daysLeft)}
							</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</main>
