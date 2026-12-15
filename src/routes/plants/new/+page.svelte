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

    function choose(days: number) {}

    function scrollToSelected(node: HTMLElement) {}
</script>