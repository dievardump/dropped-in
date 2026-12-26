<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Track } from '#lib/types.ts';

	let { track }: { track: Track } = $props();
</script>

<!-- Only a link: the page of the track loads the player and starts it -->
<a
	class="cover"
	href={resolve('/(archive)/track/[track_id]', { track_id: String(track.id) })}
	aria-label="Play {track.title ?? 'this track'}"
>
	{#if track.thumbnail_url}
		<img src={track.thumbnail_url} alt="" />
	{/if}
	<span class="cover__play">
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
			<path d="M8 5v14l11-7z" />
		</svg>
	</span>
	<span class="cover__title">{track.title}</span>
</a>

<style>
	/* Same box as the YouTube player, so that nothing moves when it takes over */
	.cover {
		display: block;
		flex: 0 0 auto;
		margin: 10px auto;
		max-width: 640px;
		width: 100%;
		position: relative;
		overflow: hidden;
		background-color: #2a2a2a;
		color: var(--white);
		text-decoration: none;
	}

	.cover::before {
		content: '';
		display: block;
		width: 100%;
		padding-bottom: 52.65%;
	}

	.cover::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(rgba(0, 0, 0, 0.25) 40%, rgba(0, 0, 0, 0.85));
	}

	.cover:focus-visible {
		outline: 3px solid var(--white);
		outline-offset: -3px;
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cover__play {
		position: absolute;
		top: 50%;
		left: 50%;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background-color: var(--green);
		color: var(--gray);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
		transform: translate(-50%, -50%);
		transition: transform 0.2s;
	}

	.cover:hover .cover__play {
		transform: translate(-50%, -50%) scale(1.06);
	}

	.cover__play svg {
		width: 42px;
		height: 42px;
	}

	.cover__title {
		position: absolute;
		left: 16px;
		right: 16px;
		bottom: 14px;
		z-index: 1;
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		font-size: 1.8rem;
		font-weight: 700;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}

	@media (max-width: 840px) {
		.cover {
			margin: 0 auto;
		}

		.cover__title {
			font-size: 1.6rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cover__play {
			transition: none;
		}
	}
</style>
