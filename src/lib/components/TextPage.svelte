<!-- Look of the legal pages -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import SectionContent from './SectionContent.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<SectionContent>
	<section>
		{@render children()}
	</section>
</SectionContent>

<style>
	section {
		width: 95%;
		margin: 25px auto;
	}

	section :global(h1) {
		margin-top: 30px;
	}

	section :global(h2) {
		margin-top: 25px;
		font-size: 0.95em;
	}

	section :global(h3) {
		margin-top: 20px;
		font-size: 0.9em;
	}

	section :global(p) {
		font-size: 0.9em;
	}
</style>
