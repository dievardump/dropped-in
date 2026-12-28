<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { YouTubeController } from '#lib/players/youtube.ts';

	interface Props {
		trackId: number;
		/** Null when the track is played by something else. */
		videoId: string | null;
		onended: () => void;
		onunplayable: () => void;
	}

	let { trackId, videoId, onended, onunplayable }: Props = $props();

	const player: Attachment<HTMLElement> = (node) => {
		// Props are only read in the callback and in the nested effect: one controller for all tracks.
		const controller = new YouTubeController(
			node,
			() => onended(),
			() => onunplayable()
		);
		$effect(() => {
			// Two tracks can share a video, which must then start again.
			void trackId;
			controller.play(videoId);
		});
		return () => controller.destroy();
	};
</script>

<div class="youtube-wrapper" hidden={!videoId} {@attach player}></div>

<style>
	.youtube-wrapper {
		margin: 10px auto;
		max-width: 640px;
		width: 100%;
		position: relative;
	}

	.youtube-wrapper::before {
		content: '';
		display: block;
		width: 100%;
		padding-bottom: 52.65%;
	}

	/* Created by the YouTube API */
	.youtube-wrapper :global(#youtube-player) {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}

	@media (max-width: 840px) {
		.youtube-wrapper {
			margin: 0 auto;
		}
	}
</style>
