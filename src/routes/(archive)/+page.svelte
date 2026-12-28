<script lang="ts">
	import { fetchTrack } from '#lib/api.ts';
	import TrackCover from '#lib/components/TrackCover.svelte';
	import TrackInfos from '#lib/components/TrackInfos.svelte';
	import { getTrackList, getUi } from '#lib/context.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const list = getTrackList();
	const ui = getUi();

	const first = $derived(list.tracks[0]);
	// Not the track itself: new but equal data must not be fetched again.
	const firstId = $derived(first?.id);

	/** Already there without filters, and then not a promise: the posts are in the server HTML. */
	const fullTrack = $derived.by(() => {
		if (firstId === undefined || data.firstTrack?.id === firstId) return data.firstTrack;
		return fetchTrack(firstId).catch(() => null);
	});
</script>

<svelte:head>
	<title>drOpped-iN - Klubnacht's tracklist</title>
</svelte:head>

<h1 class="visually-hidden">Tracks played at Berghain and Panorama Bar</h1>
{#if first}
	<TrackCover track={first} />
	<h2 class="track-title">{first.title ?? 'Untitled track'}</h2>
	{#await fullTrack then track}
		{#if track}
			<TrackInfos {track} pages={data.config.pages} level={3} />
		{:else}
			<p role="alert" class={{ visible: ui.details }}>
				The posts of this track could not be loaded.
			</p>
		{/if}
	{/await}
{/if}

<style>
	p {
		margin: 30px 20px;
		text-align: center;
	}

	/* Same as the details they replace */
	@media (max-width: 840px) {
		p:not(.visible) {
			display: none;
		}
	}
</style>
