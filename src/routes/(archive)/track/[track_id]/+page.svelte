<script lang="ts">
	import { tick } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { navigating, page } from '$app/state';
	import SoundCloudPlayer from '#lib/components/SoundCloudPlayer.svelte';
	import TrackInfos from '#lib/components/TrackInfos.svelte';
	import YouTubePlayer from '#lib/components/YouTubePlayer.svelte';
	import { getTrackList, getUi } from '#lib/context.ts';
	import { SKIP_DELAY } from '#lib/players/script.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const list = getTrackList();
	const ui = getUi();

	const track = $derived(data.track);
	// Derived values, so that new but equal data does not restart the players.
	const trackId = $derived(track.id);
	const videoId = $derived(track.provider === 'YouTube' ? track.provider_object_id || null : null);
	const trackUrl = $derived(
		track.provider === 'SoundCloud' ? track.provider_object_id || null : null
	);

	/** The last track a player gave up on, and the last one the visitor chose to stay on. */
	let failedId = $state<number>();
	let stayedId = $state<number>();

	// Some providers, such as DailyMotion, have no player here.
	const unplayable = $derived((videoId === null && trackUrl === null) || failedId === trackId);
	const skipping = $derived(unplayable && ui.autoplay && stayedId !== trackId);
	const nextTrack = $derived(list.neighbours(trackId).next);

	let title: HTMLElement;
	let notice: HTMLElement;
	let nextLink = $state<HTMLAnchorElement>();

	async function playNext(): Promise<void> {
		const endedId = trackId;
		const next = await list.following(endedId);
		// The user may have left, or be leaving, for another track or page. Or have chosen to stay.
		if (navigating.to || page.params.track_id !== String(endedId)) return;
		if (!ui.autoplay || stayedId === endedId) return;
		if (!next) {
			stayedId = endedId;
			return;
		}
		const wasInNotice = notice.contains(document.activeElement);
		await goto(resolve('/(archive)/track/[track_id]', { track_id: String(next.id) }), {
			reset: false
		});
		// The focused button is gone with the message.
		if (wasInNotice) {
			title.tabIndex = -1;
			title.focus();
		}
	}

	async function stay(): Promise<void> {
		stayedId = trackId;
		await tick();
		nextLink?.focus();
	}

	const onended = (): void => void playNext();
	const onunplayable = (): void => {
		failedId = trackId;
	};

	$effect(() => {
		// Two unplayable tracks can follow each other: each has its own delay.
		void trackId;
		if (!skipping) return;
		const timer = setTimeout(onended, SKIP_DELAY);
		return () => clearTimeout(timer);
	});

	afterNavigate(() => void list.loadAround(trackId));
</script>

<svelte:head>
	<title>{track.title ?? 'Untitled track'} - drOpped-iN</title>
</svelte:head>

<YouTubePlayer {trackId} {videoId} {onended} {onunplayable} />
<SoundCloudPlayer {trackId} {trackUrl} {onended} {onunplayable} />
<div class={['notice', { shown: unplayable }]} bind:this={notice}>
	<!-- Always there: screen readers only announce changes in a region they already know -->
	<p role="status">
		{#if skipping}
			This track can't be played. Starting the next one…
		{:else if unplayable}
			This track can't be played.
		{/if}
	</p>
	{#if skipping}
		<button type="button" onclick={stay}>Stay here</button>
	{:else if unplayable && nextTrack}
		<a
			href={resolve('/(archive)/track/[track_id]', { track_id: String(nextTrack.id) })}
			bind:this={nextLink}
		>
			Play the next track
		</a>
	{/if}
</div>
<h1 class="track-title" bind:this={title}>{track.title ?? 'Untitled track'}</h1>
<TrackInfos {track} pages={data.config.pages} />

<style>
	p {
		margin: 0;
	}

	.notice.shown {
		flex: 0 0 auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		width: calc(100% - 20px);
		max-width: 640px;
		margin: 10px auto;
		padding: 10px 10px 10px 16px;
		border-left: 3px solid var(--green);
		border-radius: 6px;
		background-color: #2d2d2d;
		color: #f1f1f1;
		font-size: 1.5rem;
		line-height: 1.4;
	}

	button,
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 18px;
		border: 1px solid transparent;
		border-radius: 999px;
		background-color: var(--green);
		color: var(--gray);
		font: 700 1.4rem / 1.2 sans-serif;
		text-decoration: none;
	}

	button:hover,
	a:hover {
		border-color: transparent;
		background-color: #4cc9b2;
	}
</style>
