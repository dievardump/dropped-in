<script lang="ts">
	import About from '#lib/components/About.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="content-fallback">
	<About config={data.config} />
</div>

<style>
	@media (max-width: 840px) {
		.content-fallback {
			max-height: 35vh;
			overflow: auto;
		}
	}
</style>
