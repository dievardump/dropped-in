<!-- Look of the legal pages -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import SectionContent from './SectionContent.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<SectionContent>
	<div class="text">
		{@render children()}
	</div>
</SectionContent>

<style>
	.text {
		width: 95%;
		max-width: 72ch;
		margin: 25px auto;
		line-height: 1.5;
	}

	.text :global {
		h1 {
			margin-top: 10px;
			font-size: 2.4rem;
			color: var(--white);
		}

		h2 {
			margin-top: 30px;
			color: var(--white);
		}

		h3 {
			margin-top: 25px;
			font-size: 0.95em;
		}

		h4 {
			margin-top: 20px;
			font-size: 0.9em;
		}

		p {
			margin: 1.5em 0;
			font-size: 0.95em;
		}
	}
</style>
