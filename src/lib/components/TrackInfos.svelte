<script lang="ts">
	import { getUi } from '#lib/context.ts';
	import type { FacebookPage, FullTrack } from '#lib/types.ts';
	import PostInfos from './PostInfos.svelte';

	interface Props {
		track: FullTrack;
		pages: Record<string, FacebookPage>;
		/** Of the heading, one below the title of the track. */
		level?: 2 | 3;
	}

	let { track, pages, level = 2 }: Props = $props();

	const ui = getUi();
</script>

<section class={['track-infos', { visible: ui.details }]} aria-labelledby="track-infos-title">
	<div class="track-infos__content">
		<svelte:element this={`h${level}`} id="track-infos-title" class="track-infos__title">
			Posted
			<strong>{track.posts.length}</strong>
			time{track.posts.length > 1 ? 's' : ''}
		</svelte:element>
		<ul>
			{#each track.posts as post, index (post.id)}
				<li>
					<PostInfos {post} {index} {pages} />
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	section {
		flex: 1 1 0;
		position: relative;
		overflow: auto;
		max-height: 100%;
	}

	.track-infos__content {
		padding-top: 10px;
	}

	.track-infos__title {
		text-align: center;
		font-size: 1.4rem;
		font-weight: 400;
	}

	ul {
		width: 420px;
		max-width: 95%;
		margin: 30px auto;
	}

	li {
		font-size: 0.9em;
		line-height: 1.4;
		margin-bottom: 20px;
	}

	@media (max-width: 840px) {
		section {
			transition:
				max-height 0.5s,
				visibility 0.5s;
		}

		/* Out of sight, so also out of reach of the keyboard and screen readers */
		section:not(.visible) {
			max-height: 0;
			visibility: hidden;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		section {
			transition: none;
		}
	}
</style>
