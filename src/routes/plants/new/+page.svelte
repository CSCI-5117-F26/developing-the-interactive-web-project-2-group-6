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

    function choose(days: number) {}

    function scrollToSelected(node: HTMLElement) {}
</script>