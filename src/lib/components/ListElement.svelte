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
	aria-current={active ? 'page' : undefined}
	data-active={active ? 'active' : undefined}
>
	<div class="track__image">
		<img src={track.thumbnail_url} alt={track.title} />
	</div>
	<div class="track__body">
		<span class="track__link">
			<span class="track__title">{track.title}</span>
		</span>
		<span class="track__infos">
			<span class="track__played">
				posted {track.count} time{(track.count ?? 0) > 1 ? 's' : ''}
			</span>
			<span class="track__index">
				{index + 1}
				<span class="track__index__total">/{total}</span>
			</span>
		</span>
	</div>
</a>

<style>
	.track {
		display: flex;
		position: relative;
		font-size: 1.4rem;
		line-height: 1.2em;
		padding: 5px;
		background-color: rgba(0, 0, 0, 0);
		transition: background-color 0.4s;
		text-decoration: none;
	}

	.track[data-active] {
		background-color: var(--gamma);
		color: var(--alpha);
	}

	.track__image {
		flex: 0 0 auto;
		width: 20%;
		max-width: 120px;
	}

	img {
		width: 100%;
		height: auto;
		display: block;
	}

	.track__body {
		display: flex;
		flex-direction: column;
		padding: 0 5px 0 10px;
		position: relative;
		flex: 1 1 0;
	}

	.track__link {
		font-size: 1em;
		line-height: 1.2em;
		font-weight: 800;
		transition: color 0.4s;
	}

	.track__infos {
		position: absolute;
		display: flex;
		justify-content: space-between;
		bottom: 0;
		font-size: 0.7em;
		line-height: 1.2em;
		width: calc(100% - 15px);
		color: var(--alpha);
	}

	.track:hover .track__link,
	.track[data-active] .track__link,
	.track[data-active] .track__infos {
		color: var(--white);
	}

	.track__index__total {
		font-size: 0.8em;
		line-height: 1.2em;
	}

	@media (max-width: 600px) {
		.track__link {
			font-size: 2.8vw;
			line-height: 1.1em;
		}
	}

	@media (max-width: 420px) {
		.track__link {
			font-size: 1.3rem;
			line-height: 1.1em;
		}
	}
</style>
