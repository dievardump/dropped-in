<script lang="ts">
	import { getUi } from '#lib/context.ts';
	import type { FacebookPage, FullTrack } from '#lib/types.ts';
	import PostInfos from './PostInfos.svelte';

	interface Props {
		track: FullTrack;
		pages: Record<string, FacebookPage>;
	}

	let { track, pages }: Props = $props();

	const ui = getUi();
</script>

<section class={['track-infos', { visible: ui.details }]}>
	<div class="track-infos__content">
		<header>
			Posted
			<strong>{track.posts.length}</strong>
			time{track.posts.length > 1 ? 's' : ''}
		</header>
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
		transition: max-height 0.5s;
	}

	.track-infos__content {
		padding-top: 30px;
	}

	header {
		text-align: center;
		font-size: 0.8em;
		line-height: 1.2em;
	}

	ul {
		width: 420px;
		max-width: 95%;
		margin: 30px auto;
	}

	li {
		font-size: 0.9em;
		line-height: 1.2em;
		margin-bottom: 20px;
	}

	@media (max-width: 840px) {
		section:not(.visible) {
			max-height: 0;
		}
	}

	@media (max-width: 420px) {
		li {
			font-size: 0.7em;
			line-height: 1.1em;
		}
	}
</style>
