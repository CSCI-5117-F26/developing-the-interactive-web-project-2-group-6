<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import Camera from '@lucide/svelte/icons/camera';
	import Upload from '@lucide/svelte/icons/upload';
	import X from '@lucide/svelte/icons/x';

	let {
		disabled = false,
		referenceUrl = ''
	}: {
		disabled?: boolean;
		referenceUrl?: string | null;
	} = $props();

	let photoInput: HTMLInputElement;
	let videoElement = $state<HTMLVideoElement>();

	let previewUrl = $state('');
	let error = $state('');
	let cameraOpen = $state(false);
	let cameraReady = $state(false);
	let capturing = $state(false);
	let opacity = $state(35);

	let stream: MediaStream | null = null;
	let cameraRequest = 0;

	function validPhoto(file: File) {
		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
			error = 'Please select a JPG, PNG or WebP image.';
			return false;
		}

		if (file.size > 4 * 1024 * 1024) {
			error = 'Please select an image smaller than 4 MB.';
			return false;
		}

		return true;
	}

	function showPreview(file: File) {
		if (previewUrl) URL.revokeObjectURL(previewUrl);

		previewUrl = URL.createObjectURL(file);
		error = '';
	}

	function clearPhoto() {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = '';

		if (photoInput) photoInput.value = '';
	}

	function updatePreview() {
		const file = photoInput.files?.[0];

		if (!file) {
			clearPhoto();
			return;
		}

		if (!validPhoto(file)) {
			clearPhoto();
			return;
		}

		showPreview(file);
	}

	function closeCamera() {
		cameraRequest++;
		stream?.getTracks().forEach((track) => track.stop());

		stream = null;
		cameraOpen = false;
		cameraReady = false;
		capturing = false;
	}

	async function openCamera() {
		error = '';

		if (!navigator.mediaDevices?.getUserMedia) {
			error = 'The camera requires HTTPS or localhost. You can upload a photo instead.';
			return;
		}

		const request = ++cameraRequest;
		cameraOpen = true;

		try {
			const newStream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: 'environment' }
				},
				audio: false
			});

			if (request !== cameraRequest) {
				newStream.getTracks().forEach((track) => track.stop());
				return;
			}

			stream = newStream;
			await tick();

			if (request !== cameraRequest) return;
			if (!videoElement) throw new Error('Camera preview unavailable');

			videoElement.srcObject = stream;
			await videoElement.play();

			if (request !== cameraRequest) return;

			videoElement.srcObject = stream;
			await videoElement.play();

			if (request === cameraRequest) cameraReady = true;
		} catch {
			if (request !== cameraRequest) return;

			closeCamera();
			error = 'Unable to open camera. Check your permissions or upload a photo instead.';
		}
	}

	async function capturePhoto() {
		if (!cameraReady || capturing || !videoElement?.videoWidth) return;

		capturing = true;
		const request = cameraRequest;

		try {
			const canvas = document.createElement('canvas');
			canvas.width = 900;
			canvas.height = 1200;

			const context = canvas.getContext('2d');
			if (!context) throw new Error('Canvas unavailable');

			// Match the crop displayed in the camera preview.
			const ratio = canvas.width / canvas.height;
			const width = Math.min(videoElement.videoWidth, videoElement.videoHeight * ratio);
			const height = width / ratio;

			context.drawImage(
				videoElement,
				(videoElement.videoWidth - width) / 2,
				(videoElement.videoHeight - height) / 2,
				width,
				height,
				0,
				0,
				canvas.width,
				canvas.height
			);

			const blob = await new Promise<Blob | null>((resolve) =>
				canvas.toBlob(resolve, 'image/jpeg', 0.85)
			);

			if (request !== cameraRequest) return;
			if (!blob) throw new Error('Image capture failed');

			const file = new File([blob], 'progress.jpg', {
				type: blob.type
			});

			if (!validPhoto(file)) return;

			// Use the same file input as a regular photo upload.
			const transfer = new DataTransfer();
			transfer.items.add(file);
			photoInput.files = transfer.files;

			showPreview(file);
			closeCamera();
		} catch {
			if (request === cameraRequest) {
				error = 'Unable to capture photo. Please try again or upload a picture.';
			}
		} finally {
			if (request === cameraRequest) capturing = false;
		}
	}

	onDestroy(() => {
		closeCamera();
		if (previewUrl) URL.revokeObjectURL(previewUrl);
	});
</script>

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

<div class="flex flex-col gap-3 rounded-xl border border-main-200 bg-main-50 p-3">
	<div>
		<h4 class="text-sm font-semibold text-main-900">Growth photo</h4>
		<p class="text-xs text-main-700">Optional</p>
	</div>

	{#if previewUrl}
		<div class="flex items-center gap-3">
			<img
				src={previewUrl}
				alt="Plant growth preview"
				class="size-16 shrink-0 rounded-lg object-cover"
			/>

			<div class="min-w-0 flex-1">
				<p class="text-sm font-semibold text-main-900">Photo ready</p>
				<p class="text-xs text-main-700">Saved when you mark as watered.</p>
			</div>

			<button
				type="button"
				onclick={clearPhoto}
				disabled={disabled || cameraOpen}
				aria-label="Remove selected photo"
				class="rounded-lg p-2 text-main-700 hover:bg-main-100"
			>
				<X size={18} />
			</button>
		</div>
	{/if}

	{#if cameraOpen}
		<div class="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black">
			<!-- svelte-ignore a11y_media_has_caption (Muted live camera preview) -->
			<video
				bind:this={videoElement}
				autoplay
				muted
				playsinline
				class="absolute inset-0 size-full object-cover"
			></video>

			{#if referenceUrl && cameraReady}
				<img
					src={referenceUrl}
					alt=""
					class="pointer-events-none absolute inset-0 size-full object-cover"
					style="opacity: {opacity / 100}"
				/>
			{/if}

			{#if !cameraReady}
				<div class="absolute inset-0 flex items-center justify-center text-sm text-white">
					Opening camera...
				</div>
			{/if}
		</div>

		{#if referenceUrl}
			<label class="flex flex-col gap-2 text-xs font-medium text-main-800">
				<span class="flex justify-between">
					Reference opacity
					<span>{opacity}%</span>
				</span>

				<input type="range" min="0" max="100" bind:value={opacity} class="w-full accent-main-700" />
			</label>
		{/if}

		<div class="flex gap-2">
			<button
				type="button"
				onclick={closeCamera}
				class="rounded-xl border border-main-200 bg-white px-4 py-3 text-sm font-semibold text-main-800"
			>
				Cancel
			</button>

			<button
				type="button"
				onclick={capturePhoto}
				disabled={!cameraReady || capturing || disabled}
				class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-main-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
			>
				<Camera size={18} />
				{capturing ? 'Capturing...' : 'Capture photo'}
			</button>
		</div>
	{:else}
		<div class="grid grid-cols-2 gap-2">
			<button
				type="button"
				onclick={openCamera}
				{disabled}
				class="flex items-center justify-center gap-2 rounded-xl bg-main-700 px-3 py-3 text-sm font-semibold text-white transition hover:bg-main-800 disabled:opacity-50"
			>
				<Camera size={18} />
				{previewUrl ? 'Retake' : 'Open camera'}
			</button>

			<button
				type="button"
				onclick={() => photoInput?.click()}
				{disabled}
				class="flex items-center justify-center gap-2 rounded-xl border border-main-200 bg-white px-3 py-3 text-sm font-semibold text-main-800"
			>
				<Upload size={16} />
				Upload
			</button>
		</div>
	{/if}

	{#if error}
		<p class="text-xs text-red-700" role="alert">{error}</p>
	{/if}

	<p class="text-xs text-main-700">
		4 MB maximum. Uploaded photos are public to anyone with their URL.
	</p>
</div>
