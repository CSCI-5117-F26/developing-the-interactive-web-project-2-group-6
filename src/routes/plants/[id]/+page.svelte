<script lang="ts">
	import { resolve } from '$app/paths';
	let wateredToday = $state(false);

	const plant = {
		name: 'Monstera Deliciosa',
		species: 'Swiss Cheese Plant',
		daysUntilWater: 2,
		imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop',
		light: 'Bright indirect',
		water: 'Moderate',
		location: 'Living Room',
		frequency: 'Every 3 days',
		lastWatered: '11/16/26',
		nextWatering: '11/19/26',
		about:
			'Thrives in bright, indirect sunlight with well-draining soil. Allow the top inch of soil to dry out between waterings and wipe leaves occasionally to keep them dust-free.'
	};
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

		<button
			class="cursor-pointer rounded-xl bg-white px-3 py-1.5 text-sm font-medium text-green-700 shadow-sm active:translate-y-0.5"
		>
			Edit
		</button>
	</header>

	<div class="overflow-hidden rounded-xl bg-white shadow-sm">
		<img
			src={plant.imageUrl}
			alt={plant.name}
			class="h-52 w-full bg-green-50 object-cover"
		/>
	</div>

	<section class="flex flex-col gap-1 px-1">
		<h2 class="text-xl font-bold text-green-900">{plant.name}</h2>
		<p class="text-sm text-green-700">{plant.species}</p>
		<p class="mt-1 text-sm font-medium text-green-600">
			{#if wateredToday}
				Watered today — next watering in 3 days
			{:else}
				Water needed in {plant.daysUntilWater} days
			{/if}
		</p>
	</section>

	<section class="grid grid-cols-3 gap-3">
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Light</span>
			<span class="text-sm font-medium text-green-900">{plant.light}</span>
		</div>
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Water</span>
			<span class="text-sm font-medium text-green-900">{plant.water}</span>
		</div>
		<div class="flex flex-col gap-1 rounded-xl bg-white p-3 text-center shadow-sm">
			<span class="text-xs font-semibold tracking-wide text-green-600 uppercase">Location</span>
			<span class="text-sm font-medium text-green-900">{plant.location}</span>
		</div>
	</section>

	<section class="overflow-hidden rounded-xl bg-white shadow-sm">
		<div class="border-b border-green-100 px-4 py-3">
			<h3 class="text-base font-bold text-green-900">Water Schedule</h3>
		</div>

		<div class="divide-y divide-green-100 text-sm">
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Frequency</span>
				<span class="font-medium text-green-700">{plant.frequency}</span>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Last watered</span>
				<span class="font-medium text-green-700">
					{wateredToday ? 'Today' : plant.lastWatered}
				</span>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-green-900">Next watering</span>
				<span class="font-medium text-green-700">{plant.nextWatering}</span>
			</div>
		</div>

		<div class="p-4 pt-2">
			<button
				onclick={() => (wateredToday = !wateredToday)}
				class="w-full cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition active:translate-y-0.5 {wateredToday
					? 'bg-green-800 hover:bg-green-900'
					: 'bg-green-600 hover:bg-green-700'}"
			>
				{wateredToday ? 'Watered ✓' : 'Mark as watered'}
			</button>
		</div>
	</section>

	<section class="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
		<h3 class="text-base font-bold text-green-900">About this plant</h3>
		<p class="text-sm leading-relaxed text-green-800">{plant.about}</p>
	</section>
</main>