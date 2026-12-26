<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		big?: boolean;
		children: Snippet;
	}

	let { big = false, children }: Props = $props();
</script>

<section class={['section-content', { big }]}>
	{@render children()}
</section>

<style>
	.section-content {
		flex: 1 1 0;
		display: flex;
		flex-direction: column;
		overflow: auto;
	}

	@media (max-width: 840px) {
		.section-content {
			flex: 0 0 auto;
			transition: flex 0s;
			order: 1;
		}

		.section-content.big {
			flex: 1 1 0;
			transition: flex 0s 0.3s;
		}
	}
</style>
