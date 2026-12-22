<script lang="ts">
	import { onDestroy } from 'svelte';

	import Camera from '@lucide/svelte/icons/camera';
	import X from '@lucide/svelte/icons/x';

	let { disabled = false }: { disabled?: boolean } = $props();

	let photoInput = $state<HTMLInputElement>();
	let previewUrl = $state('');
	let error = $state('');

	function clearPhoto() {
		if (previewUrl) URL.revokeObjectURL(previewUrl);

		previewUrl = '';
		error = '';

		if (photoInput) photoInput.value = '';
	}

	function updatePreview(event: Event) {
		const input = event.currentTarget;

		if (!(input instanceof HTMLInputElement)) return;

		if (previewUrl) URL.revokeObjectURL(previewUrl);

		previewUrl = '';
		error = '';

		const file = input.files?.[0];

		if (!file) return;

		if (file.size > 4 * 1024 * 1024) {
			input.value = '';
			error = 'Photo must be 4 MB or smaller.';
			return;
		}

		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
			input.value = '';
			error = 'Choose a JPG, PNG, or WebP image.';
			return;
		}

		previewUrl = URL.createObjectURL(file);
	}

	onDestroy(() => {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
	});
</script>

<div class="flex flex-col gap-2">
	<input
		bind:this={photoInput}
		type="file"
		name="progressPhoto"
		accept="image/jpeg,image/png,image/webp"
		onchange={updatePreview}
		{disabled}
		class="hidden"
		aria-label="Select progress photo"
	/>

	{#if previewUrl}
		<div
			class="flex items-center gap-3 rounded-xl border border-main-200
				bg-main-50 p-3"
		>
			<img
				src={previewUrl}
				alt="Plant growth preview"
				class="size-16 shrink-0 rounded-lg object-cover"
			/>

			<div class="min-w-0 flex-1">
				<p class="text-sm font-semibold text-main-900">Photo ready</p>
				<p class="mt-1 text-xs text-slate-600">Saved when you mark as watered.</p>
			</div>

			<button
				type="button"
				onclick={clearPhoto}
				{disabled}
				aria-label="Remove progress photo"
				class="cursor-pointer rounded-lg p-2 text-main-700
					transition hover:bg-main-100 disabled:opacity-60"
			>
				<X size={20} />
			</button>
		</div>
	{:else}
		<button
			type="button"
			onclick={() => photoInput?.click()}
			{disabled}
			class="flex w-full cursor-pointer items-center gap-3 rounded-xl
				border border-dashed border-main-400 bg-main-50 p-3
				text-left transition hover:bg-main-100 disabled:opacity-60"
		>
			<Camera size={24} class="shrink-0 text-main-700" />

			<span class="flex flex-col gap-0.5">
				<span class="text-sm font-semibold text-main-700">Add progress photo</span>
				<span class="text-xs text-slate-600">Optional</span>
			</span>
		</button>
	{/if}

	<p class="text-xs leading-relaxed text-slate-600">
		JPG, PNG, or WebP up to 4 MB. Photos are public to anyone with their URL.
	</p>

	{#if error}
		<p class="text-xs text-red-700" role="alert">{error} No photo attached.</p>
	{/if}
</div>
