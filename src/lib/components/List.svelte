<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { resolve } from '$app/paths';
	import { getTrackList, getUi } from '#lib/context.ts';
	import type { FullTrack } from '#lib/types.ts';
	import ListElement from './ListElement.svelte';

	/** `track` is the one being shown, if any. */
	let { track }: { track: FullTrack | undefined } = $props();

	const list = getTrackList();
	const ui = getUi();

	const neighbours = $derived(track ? list.neighbours(track.id) : null);

	// Reading the tracks makes this run again after every page. An observer always reports once when
	// it starts, so pages keep coming until the button is out of view, however fast they load.
	const loadWhenVisible: Attachment = (node) => {
		void list.tracks;
		const observer = new IntersectionObserver(
			(entries) => {
				// After an error, only a click tries again: otherwise this would loop.
				if (entries.at(-1)?.isIntersecting && !list.error) void list.loadNext();
			},
			{ threshold: 0.1 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	};
</script>

<div class="list">
	<!-- Not list.loaded: on the server it keeps the value read before the first page was there -->
	{#if list.page > 0}
		<header>
			<span>
				<strong>{list.total}</strong>
				tracks
			</span>
			<button
				type="button"
				class="list__open-filters"
				title="filters"
				aria-label="filters"
				onclick={ui.toggleFilters}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="feather feather-filter"
					aria-hidden="true"
				>
					<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
				</svg>
			</button>
		</header>
		{#if neighbours}
			<div class="track-infos__toggle">
				<button type="button" onclick={ui.toggleDetails}>
					{ui.details ? 'back to list' : 'show track details'}
				</button>
				{#if neighbours.previous}
					<a
						class="previous"
						href={resolve('/(archive)/track/[track_id]', {
							track_id: String(neighbours.previous.id)
						})}
					>
						previous
					</a>
				{/if}
				{#if neighbours.next}
					<a
						class="next"
						href={resolve('/(archive)/track/[track_id]', { track_id: String(neighbours.next.id) })}
					>
						next
					</a>
				{/if}
			</div>
		{/if}
		<ul class="list__elements">
			{#each list.tracks as item, index (item.id)}
				<li class="list__element">
					<ListElement track={item} {index} total={list.total} active={item.id === track?.id} />
				</li>
			{/each}
			<li>
				<button
					type="button"
					hidden={!list.hasMore || list.fetching}
					onclick={() => void list.loadNext()}
					{@attach loadWhenVisible}
				>
					next
				</button>
			</li>
		</ul>
	{/if}
	{#if list.fetching}
		<div class="fetching">
			<strong>fetching more tracks...</strong>
		</div>
	{:else if list.error}
		<div class="error">
			<strong>error after fetching</strong>
			<strong>{list.error}</strong>
		</div>
	{/if}
</div>

<style>
	.list {
		height: 100%;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.track-infos__toggle {
		border-bottom: 1px solid var(--gamma);
		text-align: center;
		height: 40px;
		padding: 5px 0;
		position: relative;
	}

	.previous,
	.next {
		position: absolute;
		left: 10px;
		top: 50%;
		transform: translateY(-50%);
		color: var(--white);
	}

	.next {
		left: auto;
		right: 10px;
	}

	.track-infos__toggle button {
		display: none;
	}

	header {
		text-align: center;
		border-bottom: 1px solid var(--gamma);
		position: relative;
		height: 60px;
		transition: height 0.4s;
		display: flex;
		flex-direction: row;
		justify-content: center;
		align-items: center;
	}

	button {
		background-color: var(--gamma);
		color: var(--white);
		border: 1px solid var(--white);
	}

	button:hover {
		background-color: var(--white);
		color: var(--gamma);
		border: 1px solid var(--gamma);
	}

	/* Flex, because a button would otherwise centre the icon vertically */
	.list__open-filters {
		position: absolute;
		right: 10px;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		justify-content: center;
		align-items: flex-start;
		width: 35px;
		height: 35px;
		padding: 0;
		cursor: pointer;
		background-color: var(--gamma);
		border: 1px solid var(--white);
		border-radius: 50%;
		transition: all 0.5s;
	}

	.list__open-filters svg {
		stroke: var(--white);
		width: 80%;
		margin-top: 15%;
		height: auto;
		transition: all 0.5s;
	}

	.list__open-filters:hover {
		background-color: var(--white);
		border: 1px solid var(--white);
	}

	.list__open-filters:hover svg {
		stroke: var(--gamma);
	}

	.list__elements {
		flex: 1 1 0;
		overflow: auto;
	}

	.list__element {
		border-bottom: 1px solid rgba(0, 0, 0, 0.5);
	}

	.list__element:nth-child(odd) {
		background-color: var(--black);
	}

	.fetching {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 100%;
		background: var(--gamma);
		color: var(--white);
		text-align: center;
		padding: 20px;
		z-index: 10;
	}

	.fetching strong {
		color: var(--white);
	}

	@media (max-width: 840px) {
		header {
			height: 45px;
			order: 3;
			border-top: 1px solid var(--gamma);
		}

		:global(.section-list.small) header {
			height: 0;
			overflow: hidden;
		}

		.list__elements {
			order: 2;
		}

		.track-infos__toggle button {
			margin: 0 auto;
			display: inline-block;
		}
	}
</style>
