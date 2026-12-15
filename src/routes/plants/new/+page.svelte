<script lang="ts">
    import { enhance } from '$app/forms';
    import type { PageProps } from './$types';

    let { form }: PageProps = $props();

    const lightOptions = [
        { value: 'bright_direct', label: 'Bright direct' },
        { value: 'bright_indirect', label: 'Bright indirect' },
        { value: 'indirect', label: 'Indirect' },
        { value: 'low_light', label: 'Low light' }
    ];

    function frequencyLabel(days: number) {
        if (days === 1) return 'Every day';
        if (days === 7) return 'Every week';
        if (days % 7 === 0 && days <= 28) return `Every ${days / 7} weeks`;
        if (days === 30) return 'Every month';
        return `Every ${days} days`;
    }

    const wateringOptions = Array.from({ length: 30 }, (_, i) => i + 1);
    const fertilizerOptions = Array.from({ length: 90 }, (_, i) => i + 1);

    let name = $state(form?.values?.name ?? '');
    // Set photo here
    let imageUrl = $state(form?.values?.imageUrl ?? '');
    let light = $state(form?.values?.lightRequirement || 'bright_direct');
    let wateringDays = $state(Number(form?.values?.wateringFrequencyDays) || 3);
    let fertilizerDays = $state(Number(form?.values?.fertilizerFrequencyDays) || 7);
    let submitting = $state(false);
    
    let picker = $state<null | 'watering' | 'fertilizer'>(null);
    let pickerOptions = $derived(picker === 'watering' ? wateringOptions : fertilizerOptions);
    let pickerValue = $derived(picker === 'watering' ? wateringDays : fertilizerDays);

    function choose(days: number) {
        if (picker === 'watering') wateringDays = days;
        else if (picker === 'fertilizer') fertilizerDays = days;
        picker = null;
    }

    function scrollToSelected(node: HTMLElement) {
        node.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' });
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
        <h1 class="text-base font-bold text-green-900">Add a new plant</h1>
        <span class="size-9"></span>
    </header>
    <form
        method="POST"
        class="flex flex-col gap-4"
        use:enhance={() => {
            submitting = true;
            return async ({ update }) => {
                await update({ reset: false });
                submitting = false;
            };
        }}
    >
        <input type="hidden" name="imageUrl" value={imageUrl} />
        <div class="flex h-52 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl bg-white text-green-700 shadow-sm">
            {#if imageUrl}
                <img src={imageUrl} alt="Plant preview" class="h-full w-full object-cover" />
            {:else}
                <span class="text-sm">Photo coming soon</span>
            {/if}
        </div>

        <section class="flex flex-col gap-1">
            <input
                type="text"
                name="name"
                bind:value={name}
                placeholder="Name your plant"
                maxlength="60"
                required
                aria-invalid={form?.errors?.name ? 'true' : undefined}
                class="w-full rounded-xl bg-white px-4 py-3 text-sm text-green-900 shadow-sm outline-none placeholder:text-green-600/70 focus:ring-2 focus:ring-green-500"
            />
            {#if form?.errors?.name}
                <p class="px-1 text-xs text-red-600">{form.errors.name}</p>
            {/if}
        </section>

        <section class="flex flex-col gap-1">
            <input type="hidden" name="wateringFrequencyDays" value={wateringDays} />
            <button
                type="button"
                onclick={() => (picker = 'watering')}
                class="flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3 text-left text-sm shadow-sm active:translate-y-0.5"
            >
                <span class="text-green-900">Watering schedule</span>
                <span class="font-medium text-green-700">{frequencyLabel(wateringDays)}</span>
            </button>
            {#if form?.errors?.watering}
                <p class="px-1 text-xs text-red-600">{form.errors.watering}</p>
            {/if}
        </section>

        <section class="flex flex-col gap-1">
            <input type="hidden" name="fertilizerFrequencyDays" value={fertilizerDays} />
            <button
                type="button"
                onclick={() => (picker = 'fertilizer')}
                class="flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-4 py-3 text-left text-sm shadow-sm active:translate-y-0.5"
            >
                <span class="text-green-900">Fertilizer schedule</span>
                <span class="font-medium text-green-700">{frequencyLabel(fertilizerDays)}</span>
            </button>
            {#if form?.errors?.fertilizer}
                <p class="px-1 text-xs text-red-600">{form.errors.fertilizer}</p>
            {/if}
        </section>

        <fieldset class="flex flex-col gap-2">
            light options
        </fieldset>

        <button
            type="submit"
            disabled={submitting}
            class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
            {submitting ? 'Adding...' : 'Add plant'}
        </button>
    </form>
</main>