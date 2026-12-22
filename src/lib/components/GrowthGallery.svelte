<script lang="ts">
	import Camera from '@lucide/svelte/icons/camera';
	import X from '@lucide/svelte/icons/x';

	type GrowthPhoto = {
		id: string;
		url: string;
		date: string;
	};

	let { photos }: { photos: GrowthPhoto[] } = $props();

	let selectedId = $state<string | null>(null);
	let selectedPhoto = $derived(photos.find((photo) => photo.id === selectedId));
</script>

<section class="flex flex-col gap-3 rounded-2xl border border-main-100 bg-white p-4 shadow-sm">
	<div class="flex items-center justify-between gap-2">
		<h2 class="font-heading text-lg font-bold text-main-950">Growth Journal</h2>

		<span class="shrink-0 rounded-full bg-main-50 px-3 py-1 text-xs font-medium text-main-700">
			{photos.length}
			{photos.length === 1 ? 'photo' : 'photos'}
		</span>
	</div>

	{#if photos.length > 0}
		{#if selectedPhoto}
			<div class="overflow-hidden rounded-xl bg-main-50">
				<img
					src={selectedPhoto.url}
					alt="Selected plant growth view"
					class="max-h-96 w-full object-contain"
				/>

				<div class="flex items-center justify-between px-3 py-2">
					<span class="text-sm font-medium text-main-800">
						{selectedPhoto.date}
					</span>

					<button
						type="button"
						onclick={() => (selectedId = null)}
						aria-label="Close preview"
						class="rounded-lg p-2 text-main-700 hover:bg-main-100"
					>
						<X size={18} />
					</button>
				</div>
			</div>
		{/if}

		<div class="grid grid-cols-3 gap-2">
			{#each photos as photo (photo.id)}
				<button
					type="button"
					onclick={() => (selectedId = selectedId === photo.id ? null : photo.id)}
					aria-label={`View growth entry: ${photo.date}`}
					aria-pressed={selectedId === photo.id}
					class="flex min-w-0 flex-col gap-1 text-center"
				>
					<img
						src={photo.url}
						alt=""
						loading="lazy"
						class="aspect-[3/4] w-full rounded-lg bg-main-50 object-cover transition
							{selectedId === photo.id ? 'ring-2 ring-main-500' : ''}"
					/>

					<span class="text-xs leading-tight text-main-700">
						{photo.date}
					</span>
				</button>
			{/each}
		</div>
	{:else}
		<div class="flex flex-col items-center gap-2 rounded-xl bg-main-50 p-6 text-center">
			<Camera size={28} class="text-main-500" strokeWidth={1.5} />

			<p class="text-sm font-semibold text-main-900">No growth photos yet</p>

			<p class="text-xs text-main-700">
				Take a picture while watering your plant to start tracking its growth.
			</p>
		</div>
	{/if}
</section>
