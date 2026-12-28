<script lang="ts">
	import About from '#lib/components/About.svelte';
	import SectionContent from '#lib/components/SectionContent.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>About - drOpped-iN</title>
</svelte:head>

<SectionContent>
	<About config={data.config} />
</SectionContent>
