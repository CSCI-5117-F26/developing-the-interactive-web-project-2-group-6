<script lang="ts">
	type PlantTask = {
		id: number;
		name: string;
		frequency: string;
		lastWatered: string;
		imageUrl: string;
	};

	const totalTasks = 5;

	let completedCount = $state(2);
	let queue = $state<PlantTask[]>([
		{
			id: 1,
			name: 'Monstera',
			frequency: 'Water every 3 days',
			lastWatered: 'Nov 16',
			imageUrl:
				'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop'
		},
		{
			id: 2,
			name: 'Snake Plant',
			frequency: 'Water every 10 days',
			lastWatered: 'Nov 9',
			imageUrl:
				'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?w=600&auto=format&fit=crop'
		},
		{
			id: 3,
			name: 'Pothos',
			frequency: 'Water every 5 days',
			lastWatered: 'Nov 14',
			imageUrl:
				'https://images.unsplash.com/photo-1598880940371-c756e015faf1?w=600&auto=format&fit=crop'
		}
	]);

	let currentPlant = $derived(queue[0]);
	let progressPercent = $derived(Math.min(100, Math.round((completedCount / totalTasks) * 100)));

	function markAsWatered() {
		if (!currentPlant) return;
		queue = queue.slice(1);
		completedCount += 1;
	}

	function skipForNow() {
		if (queue.length <= 1) return;
		queue = [...queue.slice(1), queue[0]];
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
		<h1 class="text-base font-bold text-green-900">To-do</h1>
		<span class="size-9"></span>
	</header>

	<div>
		<h2 class="text-lg font-bold text-green-900">To-do</h2>
		<p class="text-sm text-green-700">
			{#if queue.length > 0}
				{queue.length} {queue.length === 1 ? 'plant still needs' : 'plants still need'} care today
			{:else}
				All plants are cared for today!
			{/if}
		</p>
	</div>

	{#if currentPlant}
		<div class="overflow-hidden rounded-xl bg-white shadow-sm">
			<img
				src={currentPlant.imageUrl}
				alt={currentPlant.name}
				class="h-52 w-full bg-green-50 object-cover"
			/>

			<div class="flex flex-col gap-4 p-4">
				<div>
					<h3 class="text-lg font-bold text-green-900">{currentPlant.name}</h3>
					<p class="text-sm text-green-700">{currentPlant.frequency}</p>
					<p class="text-xs text-green-600">Last watered: {currentPlant.lastWatered}</p>
				</div>

				<div class="flex flex-col gap-2">
					<button
						onclick={markAsWatered}
						class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5"
					>
						Mark as Watered
					</button>

					<button
						onclick={skipForNow}
						class="cursor-pointer py-1 text-center text-sm font-medium text-green-700 hover:text-green-900"
					>
						Skip for now &rarr;
					</button>
				</div>
			</div>
		</div>
	{:else}
		<div class="rounded-xl bg-white p-8 text-center shadow-sm">
			<p class="text-base font-bold text-green-900">You're all caught up!</p>
			<p class="mt-1 text-sm text-green-700">Great job taking care of your plants today.</p>
		</div>
	{/if}

	<section class="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
		<div class="flex items-center justify-between text-sm">
			<span class="font-semibold text-green-900">Today's progress</span>
			<span class="font-medium text-green-700">{completedCount} / {totalTasks} complete</span>
		</div>

		<div class="h-3 w-full overflow-hidden rounded-full bg-green-100">
			<div
				class="h-full rounded-full bg-green-600 transition-all duration-300"
				style="width: {progressPercent}%"
			></div>
		</div>
	</section>
</main>
