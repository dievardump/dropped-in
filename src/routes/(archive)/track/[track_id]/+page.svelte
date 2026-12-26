<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { navigating, page } from '$app/state';
	import SoundCloudPlayer from '#lib/components/SoundCloudPlayer.svelte';
	import TrackInfos from '#lib/components/TrackInfos.svelte';
	import YouTubePlayer from '#lib/components/YouTubePlayer.svelte';
	import { getTrackList } from '#lib/context.ts';
	import { SKIP_DELAY } from '#lib/players/script.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const list = getTrackList();

	const track = $derived(data.track);
	// Derived values, so that new but equal data does not restart the players.
	const trackId = $derived(track.id);
	const videoId = $derived(track.provider === 'YouTube' ? track.provider_object_id || null : null);
	const trackUrl = $derived(
		track.provider === 'SoundCloud' ? track.provider_object_id || null : null
	);
	const playable = $derived(videoId !== null || trackUrl !== null);

	async function playNext(): Promise<void> {
		const endedId = trackId;
		const next = await list.following(endedId);
		// The user may have left, or be leaving, for another track or page.
		if (!next || navigating.to || page.params.track_id !== String(endedId)) return;
		await goto(resolve('/(archive)/track/[track_id]', { track_id: String(next.id) }), {
			reset: false
		});
	}

	const onended = (): void => void playNext();

	// Providers without a player, such as DailyMotion
	$effect(() => {
		if (playable || !trackId) return;
		const timer = setTimeout(onended, SKIP_DELAY);
		return () => clearTimeout(timer);
	});

	afterNavigate(() => void list.loadAround(trackId));
</script>

<YouTubePlayer {trackId} {videoId} {onended} />
<SoundCloudPlayer {trackId} {trackUrl} {onended} />
<TrackInfos {track} pages={data.config.pages} />
