<script lang="ts">
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import Filters from '#lib/components/Filters.svelte';
	import List from '#lib/components/List.svelte';
	import SectionContent from '#lib/components/SectionContent.svelte';
	import { getTrackList, getUi } from '#lib/context.ts';
	import type { FullTrack } from '#lib/types.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const list = getTrackList();
	const ui = getUi();

	// Only the initial value matters: the list then grows on its own.
	untrack(() => list.start(data.firstPage));

	const track = $derived(page.data.track as FullTrack | undefined);
	const showDetails = $derived(track !== undefined && ui.details);
</script>

<section class={['section-list', { small: showDetails }]}>
	<Filters config={data.config} />
	<List {track} />
</section>
<SectionContent big={showDetails}>
	{@render children()}
</SectionContent>

<style>
	.section-list {
		flex: 0 0 420px;
		border: 1px solid var(--gamma);
		border-top: none;
		position: relative;
	}

	@media (max-width: 840px) {
		.section-list {
			order: 2;
			flex: 1 1 0;
			border: none;
			border-top: 1px solid var(--gamma);
			margin-top: auto;
			max-height: 100%;
			transition: max-height 0.5s;
		}

		.section-list.small {
			max-height: 42px;
		}
	}
</style>
