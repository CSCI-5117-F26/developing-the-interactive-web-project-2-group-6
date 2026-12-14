<script lang="ts">
	import { resolve } from '$app/paths';
	const plantsNeedingWater = 3;

	const quickLinks: { label: string; href: string }[] = [
		{ label: 'Manage Plants', href: resolve('/plants/[id]', { id: '1' }) },
		{ label: 'Add Plant', href: resolve('/plants/[id]', { id: 'new' }) },
		{ label: 'To-do List', href: resolve('/todo') },
		{ label: 'Profile', href: resolve('/profile') }
	];
</script>

<main class="mx-auto flex max-w-md flex-col gap-5 p-4 text-green-950">
	<header class="border-b border-green-200/70 pb-3">
		<h1 class="text-2xl font-bold tracking-tight text-green-900">Rootine</h1>
		<p class="text-sm text-green-700">A little care, every day.</p>
	</header>

	<section class="flex flex-col gap-3">
		<div>
			<h2 class="text-lg font-bold text-green-900">Today</h2>
			<p class="text-sm text-green-700">Here is what your plants need.</p>
		</div>

		<div class="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm">
			<div>
				<h3 class="text-base font-bold text-green-900">Watering Reminder</h3>
				<p class="text-sm text-green-700">
					{plantsNeedingWater} plants need watering today
				</p>
			</div>

			<a
				href={resolve('/todo')}
				class="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5"
			>
				<span>View To-do List</span>
				<span aria-hidden="true">&rarr;</span>
			</a>
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg font-bold text-green-900">Quick Links</h2>

		<div class="grid grid-cols-2 gap-3">
			{#each quickLinks as link (link.label)}
				<a
					href={link.href}
					class="flex min-h-20 items-center justify-center rounded-xl bg-white p-4 text-center text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50 active:translate-y-0.5"
				>
					{link.label}
				</a>
			{/each}
		</div>
	</section>
</main>