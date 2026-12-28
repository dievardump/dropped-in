<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { resolve } from '$app/paths';
	import { rememberAutoplay } from '#lib/autoplay.ts';
	import { getTrackList, getUi } from '#lib/context.ts';
	import type { SiteConfig } from '#lib/types.ts';
	import Filters from './Filters.svelte';
	import ListElement from './ListElement.svelte';

	interface Props {
		config: SiteConfig;
		/** The track being shown, if any. */
		currentId: number | undefined;
	}

	let { config, currentId }: Props = $props();

	const list = getTrackList();
	const ui = getUi();

	const neighbours = $derived(currentId === undefined ? null : list.neighbours(currentId));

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

	/** Runs when tracks arrive: a first page means new filters, the next ones are only added. */
	const startAtTheTop: Attachment = (node) => {
		void list.tracks;
		if (list.page === 1) node.scrollTop = 0;
	};
</script>

<div class="list">
	{#if neighbours}
		<div class="track-infos__toggle">
			{#if neighbours.previous}
				<a
					class="pill arrow previous"
					href={resolve('/(archive)/track/[track_id]', {
						track_id: String(neighbours.previous.id)
					})}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
					<span class="arrow__label">previous</span>
					<span class="visually-hidden">track: {neighbours.previous.title}</span>
				</a>
			{/if}
			<button type="button" class="pill details" onclick={ui.toggleDetails}>
				{ui.details ? 'back to list' : 'show track details'}
			</button>
			{#if neighbours.next}
				<a
					class="pill arrow next"
					href={resolve('/(archive)/track/[track_id]', { track_id: String(neighbours.next.id) })}
				>
					<span class="arrow__label">next</span>
					<span class="visually-hidden">track: {neighbours.next.title}</span>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
				</a>
			{/if}
		</div>
	{/if}
	<div class="list__body">
		<Filters {config} />
		<!-- Read by screen readers. Always there: they only announce changes in a region they already know -->
		<p class="visually-hidden" role="status">
			{#if list.fetching}
				Fetching more tracks
			{:else if list.total > 0}
				{list.total} track{list.total > 1 ? 's' : ''} found, {list.tracks.length} loaded
			{:else}
				No track found
			{/if}
		</p>
		<!-- Not list.loaded: on the server it keeps the value read before the first page was there -->
		{#if list.page > 0}
			<div class="summary">
				<div>
					{#if list.total > 0}
						<strong>{list.total}</strong> track{list.total > 1 ? 's' : ''}
					{:else}
						<strong>No track found</strong>
						<p>Try other words, or fewer filters.</p>
					{/if}
				</div>
				<label class="autoplay">
					Autoplay
					<input
						type="checkbox"
						role="switch"
						bind:checked={ui.autoplay}
						onchange={() => rememberAutoplay(ui.autoplay)}
					/>
				</label>
			</div>
			<ul class="list__elements" {@attach startAtTheTop}>
				{#each list.tracks as item, index (item.id)}
					<li class="list__element">
						<ListElement track={item} {index} total={list.total} active={item.id === currentId} />
					</li>
				{/each}
				<li class="list__more">
					<button
						type="button"
						class="pill"
						hidden={!list.hasMore || list.fetching}
						onclick={() => void list.loadNext()}
						{@attach loadWhenVisible}
					>
						load more tracks
					</button>
				</li>
			</ul>
		{/if}
		{#if list.fetching}
			<div class="fetching" aria-hidden="true">fetching more tracks...</div>
		{:else if list.error}
			<div class="error" role="alert">
				<span>
					<strong>error after fetching</strong>
					{list.error}
				</span>
				<!-- Also here: after new filters, the button that loads more can be far below -->
				<button type="button" class="pill" onclick={() => void list.loadNext()}>try again</button>
			</div>
		{/if}
	</div>
</div>

<style>
	.list {
		height: 100%;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.list__body {
		flex: 1 1 0;
		min-height: 0;
		position: relative;
		display: flex;
		flex-direction: column;
	}

	/* 53px, plus the border of .section-list: all that is left on mobile while details are open */
	.track-infos__toggle {
		flex: 0 0 53px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 10px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.pill,
	.pill:hover {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		min-height: 44px;
		padding: 0 14px;
		border: 1px solid transparent;
		border-radius: 999px;
		background-color: rgba(255, 255, 255, 0.08);
		color: #e8e8e8;
		font: 500 1.3rem / 1 sans-serif;
		text-decoration: none;
		white-space: nowrap;
		transition: background-color 0.2s;
	}

	.pill:hover {
		background-color: rgba(255, 255, 255, 0.12);
		color: var(--white);
	}

	.pill:focus-visible {
		outline: 2px solid var(--white);
		outline-offset: -2px;
	}

	.pill svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Two equal circles, out of the flow: growing over the row moves nothing else */
	a.pill.arrow {
		position: absolute;
		top: 50%;
		z-index: 1;
		gap: 0;
		padding: 0 13px;
		transform: translateY(-50%);
	}

	.previous {
		left: 10px;
	}

	.next {
		right: 10px;
	}

	/* Still read by screen readers while it has no width */
	.arrow__label {
		max-width: 0;
		overflow: hidden;
		line-height: 1.4;
		opacity: 0;
		transition:
			max-width 0.25s,
			margin 0.25s,
			opacity 0.2s;
	}

	.arrow:focus-visible {
		background-color: #3a3a3a;
	}

	.arrow:focus-visible .arrow__label {
		max-width: 9em;
		margin: 0 4px;
		opacity: 1;
	}

	/* Not on touch screens, where hover would stay after a tap */
	@media (hover: hover) {
		/* Opaque: it can cover the button in the middle */
		.arrow:hover {
			background-color: #3a3a3a;
		}

		.arrow:hover .arrow__label {
			max-width: 9em;
			margin: 0 4px;
			opacity: 1;
		}
	}

	.details {
		display: none;
	}

	.summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex: 0 0 auto;
		padding: 0 12px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
		color: var(--alpha);
		font-size: 1.3rem;
		line-height: 1.4;
	}

	.summary strong {
		color: #f1f1f1;
		font-weight: 600;
	}

	.summary p {
		margin: 4px 0 0;
	}

	.autoplay {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		cursor: pointer;
	}

	/* Borders and not backgrounds, which are not drawn in forced colours */
	.autoplay input {
		appearance: none;
		flex: 0 0 auto;
		width: 38px;
		height: 22px;
		margin: 0;
		padding: 3px;
		border: 2px solid var(--line);
		border-radius: 999px;
		cursor: pointer;
	}

	.autoplay input::before {
		content: '';
		display: block;
		width: 0;
		border: 6px solid var(--alpha);
		border-radius: 50%;
		transition: transform 0.2s;
	}

	.autoplay input:checked {
		border-color: var(--green);
		background-color: var(--green);
	}

	.autoplay input:checked::before {
		border-color: var(--gray);
		transform: translateX(16px);
	}

	.list__elements {
		flex: 1 1 0;
		min-height: 0;
		overflow: auto;
		color-scheme: dark;
	}

	.list__element + .list__element {
		border-top: 1px solid rgba(255, 255, 255, 0.08);
	}

	.list__more {
		padding: 8px;
		text-align: center;
	}

	.fetching {
		position: absolute;
		bottom: 16px;
		left: 50%;
		z-index: 1;
		padding: 10px 18px;
		border-radius: 999px;
		background-color: #333;
		color: #f1f1f1;
		font-size: 1.3rem;
		line-height: 1.2;
		white-space: nowrap;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
		transform: translateX(-50%);
		pointer-events: none;
		/* Not shown at all when the answer is quick */
		animation: appear 0.2s 0.2s both;
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	.error {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.08);
		background-color: rgba(255, 255, 255, 0.06);
		color: #c8c8c8;
		font-size: 1.3rem;
		line-height: 1.4;
	}

	.error span {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.error strong {
		display: block;
		color: #f1f1f1;
	}

	@media (max-width: 840px) {
		.details {
			display: inline-flex;
		}

		.list__body {
			transition: visibility 0.5s;
		}

		/* Out of sight, so also out of reach of the keyboard */
		:global(.section-list.small) .list__body {
			visibility: hidden;
		}
	}

	@media (max-width: 359px) {
		.pill,
		.pill:hover {
			padding: 0 8px;
			font-size: 1.2rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pill,
		.pill:hover,
		.arrow__label,
		.autoplay input::before,
		.list__body {
			transition: none;
		}
	}
</style>
