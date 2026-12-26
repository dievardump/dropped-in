<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Track } from '#lib/types.ts';

	interface Props {
		track: Track;
		index: number;
		total: number;
		active: boolean;
	}

	let { track, index, total, active }: Props = $props();
</script>

<a
	class="track"
	href={resolve('/(archive)/track/[track_id]', { track_id: String(track.id) })}
	title={track.title}
	aria-current={active ? 'true' : undefined}
	data-active={active ? 'active' : undefined}
>
	<span class="track__image">
		{#if track.thumbnail_url}
			<img src={track.thumbnail_url} alt="" loading="lazy" />
		{/if}
	</span>
	<span class="track__body">
		<span class="track__title">{track.title}</span>
		<span class="track__infos">
			<span>posted {track.count} time{(track.count ?? 0) > 1 ? 's' : ''}</span>
			<span>{index + 1}/{total}</span>
		</span>
	</span>
</a>

<style>
	.track {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 12px;
		color: #b3b3b3;
		text-decoration: none;
		transition: background-color 0.2s;
	}

	.track:hover {
		background-color: rgba(255, 255, 255, 0.06);
	}

	.track[data-active] {
		background-color: rgba(36, 159, 137, 0.2);
		box-shadow: inset 3px 0 0 var(--green);
	}

	.track:focus-visible {
		outline: 2px solid var(--white);
		outline-offset: -2px;
	}

	.track__image {
		flex: 0 0 112px;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border-radius: 6px;
		background-color: rgba(255, 255, 255, 0.08);
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.track__body {
		flex: 1 1 0;
		min-width: 0;
	}

	.track__title {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow-wrap: anywhere;
		color: #f1f1f1;
		font-size: 1.4rem;
		font-weight: 600;
		line-height: 1.35;
	}

	.track__infos {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		margin-top: 4px;
		font-size: 1.2rem;
		line-height: 1.35;
	}

	@media (max-width: 840px) {
		.track {
			padding: 6px 10px;
		}
	}

	@media (max-width: 420px) {
		.track__image {
			flex-basis: 96px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.track {
			transition: none;
		}
	}
</style>
