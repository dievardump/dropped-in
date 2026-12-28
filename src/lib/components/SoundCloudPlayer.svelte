<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { SoundCloudController } from '#lib/players/soundcloud.ts';

	interface Props {
		trackId: number;
		/** Null when the track is played by something else. */
		trackUrl: string | null;
		onended: () => void;
		onunplayable: () => void;
	}

	let { trackId, trackUrl, onended, onunplayable }: Props = $props();

	const player: Attachment<HTMLElement> = (node) => {
		// Props are only read in the callback and in the nested effect: one controller for all tracks.
		const controller = new SoundCloudController(
			node,
			() => onended(),
			() => onunplayable()
		);
		$effect(() => {
			// Two tracks can share a sound, which must then start again.
			void trackId;
			controller.play(trackUrl);
		});
		return () => controller.destroy();
	};
</script>

<div class="soundcloud-wrapper" hidden={!trackUrl} {@attach player}></div>

<style>
	/* Created by the controller */
	.soundcloud-wrapper :global(iframe) {
		display: block;
		border: 0;
	}
</style>
