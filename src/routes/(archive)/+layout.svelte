<script lang="ts">
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import Intro from '#lib/components/Intro.svelte';
	import List from '#lib/components/List.svelte';
	import SectionContent from '#lib/components/SectionContent.svelte';
	import { getTrackList, getUi } from '#lib/context.ts';
	import type { FullTrack } from '#lib/types.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const list = getTrackList();
	const ui = getUi();

	// Only the initial value matters: the list then grows on its own.
	// Before anything derived from the list: during server rendering, a derived value read too early
	// stays as it was.
	untrack(() => list.start(data.firstPage));

	const track = $derived(page.data.track as FullTrack | undefined);
	/** The open track, or on home the first of the list. None when the address has an unknown track. */
	const currentId = $derived(page.params.track_id === undefined ? list.tracks[0]?.id : track?.id);
	const showDetails = $derived(currentId !== undefined && ui.details);
</script>

<Intro config={data.config} />
<!-- First, also for the keyboard: the list keeps growing, nothing after it could be reached -->
<SectionContent big={showDetails}>
	{@render children()}
</SectionContent>
<section
	id="tracks"
	tabindex="-1"
	aria-labelledby="tracks-title"
	class={['section-list', { small: showDetails }]}
>
	<h2 id="tracks-title" class="visually-hidden">List of tracks</h2>
	<List config={data.config} {currentId} />
</section>

<style>
	.section-list {
		flex: 0 0 420px;
		min-width: 0;
		border-left: 1px solid rgba(255, 255, 255, 0.08);
		position: relative;
	}

	.section-list:focus-visible {
		outline-offset: -2px;
	}

	@media (max-width: 840px) {
		.section-list {
			flex: 1 1 0;
			border: none;
			border-top: 1px solid var(--gamma);
			margin-top: auto;
			max-height: 100%;
			transition: max-height 0.5s;
		}

		/* On a small screen or with large text, main scrolls rather than leaving no room for the list */
		.section-list:not(.small) {
			min-height: 34rem;
		}

		.section-list.small {
			max-height: 54px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.section-list {
			transition: none;
		}
	}
</style>
