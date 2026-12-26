<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { getTrackList } from '#lib/context.ts';
	import { datePart } from '#lib/format.ts';
	import { MAX_SEARCH_LENGTH } from '#lib/search-params.ts';
	import type { Filters, SiteConfig } from '#lib/types.ts';

	let { config }: { config: SiteConfig } = $props();

	const SEARCH_DELAY = 300;

	const SORTS: { label: string; order: Filters['order']; order_type: Filters['order_type'] }[] = [
		{ label: 'Latest played', order: 'date', order_type: 'desc' },
		{ label: 'Oldest played', order: 'date', order_type: 'asc' },
		{ label: 'Most played', order: 'count', order_type: 'desc' },
		{ label: 'Least played', order: 'count', order_type: 'asc' }
	];

	const list = getTrackList();

	const minDate = $derived(datePart(config.firstPostedAt));
	const maxDate = $derived(datePart(config.lastPostedAt));

	/** What is typed, which can be ahead of the applied filters. */
	let search = $state(untrack(() => list.filters.search_text));
	let showDates = $state(false);

	const hasDates = $derived(list.filters.date_after !== '' || list.filters.date_before !== '');
	const canClear = $derived(hasDates || list.filters.facebook_page !== '' || search !== '');

	let searchInput: HTMLInputElement;
	let allChip: HTMLButtonElement;
	let timer: ReturnType<typeof setTimeout> | undefined;
	onDestroy(() => clearTimeout(timer));

	/** Always takes the typed text along, so that another control never loses it. */
	function apply(change: Partial<Filters> = {}): void {
		clearTimeout(timer);
		const current = list.filters;
		const next: Filters = { ...current, search_text: search, ...change };
		const changed = (Object.keys(next) as (keyof Filters)[]).some(
			(name) => next[name] !== current[name]
		);
		if (changed) void list.applyFilters(next);
	}

	function applySoon(): void {
		clearTimeout(timer);
		timer = setTimeout(apply, SEARCH_DELAY);
	}

	function submitSearch(event: SubmitEvent): void {
		event.preventDefault();
		apply();
	}

	function clearSearch(): void {
		search = '';
		apply();
		searchInput.focus();
	}

	function sortBy(value: string): void {
		const sort = SORTS.find(({ order, order_type }) => `${order}:${order_type}` === value);
		if (sort) apply({ order: sort.order, order_type: sort.order_type });
	}

	function clearAll(): void {
		search = '';
		apply({ facebook_page: '', date_after: '', date_before: '' });
		// The button that was clicked disappears.
		allChip.focus();
	}
</script>

{#snippet dateInput(
	name: 'date_after' | 'date_before',
	text: string,
	label: string,
	min: string,
	max: string
)}
	<label class="date">
		{text}
		<!-- A date being typed is invalid for a while. Left like that, it goes back to the applied one -->
		<input
			type="date"
			{name}
			aria-label={label}
			value={list.filters[name]}
			{min}
			{max}
			onchange={({ currentTarget }) => {
				if (currentTarget.validity.valid) apply({ [name]: currentTarget.value });
			}}
			onblur={({ currentTarget }) => {
				if (!currentTarget.validity.valid) currentTarget.value = list.filters[name];
			}}
		/>
	</label>
{/snippet}

<div class="filters">
	<div class="filters__row">
		<form class="search" role="search" onsubmit={submitSearch}>
			<svg class="search__icon" viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="11" cy="11" r="7" />
				<path d="M16.5 16.5 21 21" />
			</svg>
			<input
				type="search"
				name="search_text"
				aria-label="Search tracks"
				placeholder="Search tracks or posts"
				autocomplete="off"
				enterkeyhint="search"
				maxlength={MAX_SEARCH_LENGTH}
				bind:this={searchInput}
				bind:value={search}
				oninput={applySoon}
			/>
			{#if search !== ''}
				<button type="button" class="search__clear" aria-label="Clear search" onclick={clearSearch}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M6 6l12 12M18 6 6 18" />
					</svg>
				</button>
			{/if}
		</form>
		<div class="sort">
			<select
				aria-label="Sort"
				autocomplete="off"
				value="{list.filters.order}:{list.filters.order_type}"
				onchange={({ currentTarget }) => sortBy(currentTarget.value)}
			>
				{#each SORTS as { label, order, order_type } (label)}
					<option value="{order}:{order_type}">{label}</option>
				{/each}
			</select>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M6 9l6 6 6-6" />
			</svg>
		</div>
	</div>

	<div class="chips" role="group" aria-label="Filters">
		<button
			type="button"
			class={['chip', { active: list.filters.facebook_page === '' }]}
			aria-pressed={list.filters.facebook_page === ''}
			bind:this={allChip}
			onclick={() => apply({ facebook_page: '' })}
		>
			All
		</button>
		{#each Object.values(config.pages) as page (page.id)}
			<button
				type="button"
				class={['chip', { active: list.filters.facebook_page === page.slug }]}
				aria-pressed={list.filters.facebook_page === page.slug}
				onclick={() => apply({ facebook_page: page.slug })}
			>
				{page.name}
			</button>
		{/each}
		<button
			type="button"
			class={['chip', 'chip--dates', { active: hasDates, open: showDates }]}
			aria-expanded={showDates}
			aria-controls="filter-dates"
			onclick={() => (showDates = !showDates)}
		>
			Dates
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M6 9l6 6 6-6" />
			</svg>
		</button>
		{#if canClear}
			<button type="button" class="chip chip--clear" onclick={clearAll}>Clear</button>
		{/if}
	</div>

	<div class="dates" id="filter-dates" hidden={!showDates}>
		{@render dateInput(
			'date_after',
			'After',
			'Posted after',
			minDate,
			list.filters.date_before || maxDate
		)}
		{@render dateInput(
			'date_before',
			'Before',
			'Posted before',
			list.filters.date_after || minDate,
			maxDate
		)}
	</div>
</div>

<style>
	.filters {
		flex: 0 0 auto;
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 12px 12px 10px;
		color-scheme: dark;
	}

	.filters__row {
		display: flex;
		gap: 8px;
	}

	.search,
	.sort {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search {
		flex: 1 1 0;
		min-width: 0;
	}

	.sort {
		flex: 0 0 auto;
	}

	svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.search__icon,
	.sort svg {
		position: absolute;
		pointer-events: none;
		color: #b3b3b3;
	}

	.search__icon {
		left: 12px;
	}

	.sort svg {
		right: 10px;
		width: 16px;
		height: 16px;
	}

	input,
	select {
		height: 40px;
		border: 0;
		border-radius: 999px;
		background-color: rgba(255, 255, 255, 0.08);
		color: var(--white);
		transition: background-color 0.2s;
	}

	input:hover,
	select:hover {
		background-color: rgba(255, 255, 255, 0.12);
	}

	/* Not smaller than 16px: iOS would zoom in */
	.search input {
		width: 100%;
		padding: 0 38px 0 38px;
		font-size: 1.6rem;
		text-overflow: ellipsis;
		appearance: none;
	}

	.search input::placeholder {
		font-size: 1.4rem;
		color: #b3b3b3;
		opacity: 1;
	}

	.search input::-webkit-search-cancel-button {
		display: none;
	}

	.search__clear,
	.search__clear:hover {
		position: absolute;
		right: 2px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: #b3b3b3;
		transition: color 0.2s;
	}

	.search__clear:hover {
		color: var(--white);
	}

	select {
		appearance: none;
		padding: 0 30px 0 14px;
		font: 400 1.4rem / 1.2 sans-serif;
		cursor: pointer;
	}

	/* The list of choices takes its colours from the options in some browsers */
	option {
		background-color: #2a2a2a;
		color: var(--white);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.chip {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 32px;
		padding: 0 14px;
		border: 0;
		border-radius: 999px;
		background-color: rgba(255, 255, 255, 0.08);
		color: #e8e8e8;
		font: 500 1.3rem / 1 sans-serif;
		white-space: nowrap;
		transition: background-color 0.2s;
	}

	.chip:hover {
		border: 0;
		background-color: rgba(255, 255, 255, 0.12);
		color: var(--white);
	}

	.chip.active,
	.chip.active:hover {
		background-color: var(--green);
		color: var(--gray);
		font-weight: 700;
	}

	.chip--dates {
		padding-right: 10px;
	}

	.chip--dates svg {
		width: 14px;
		height: 14px;
		transition: transform 0.2s;
	}

	.chip--dates.open svg {
		transform: rotate(180deg);
	}

	.chip--clear,
	.chip--clear:hover {
		background: none;
		text-decoration: underline;
		padding: 0 8px;
	}

	.dates {
		display: flex;
		gap: 8px;
	}

	.date {
		flex: 1 1 0;
		min-width: 0;
		font-size: 1.2rem;
		line-height: 1.6;
		color: #b3b3b3;
	}

	.date input {
		display: block;
		width: 100%;
		min-width: 0;
		padding: 0 12px;
		font-size: 1.4rem;
	}

	input:focus-visible,
	select:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--white);
		outline-offset: -2px;
	}

	.chip.active:focus-visible {
		outline-color: var(--gray);
		box-shadow: 0 0 0 2px var(--white);
	}

	@media (max-width: 840px) {
		.filters {
			gap: 8px;
			padding: 8px 0 6px;
		}

		.filters__row,
		.dates {
			padding: 0 10px;
		}

		/* One row that scrolls. The vertical padding keeps the focus ring visible */
		.chips {
			flex-wrap: nowrap;
			overflow-x: auto;
			padding: 2px 10px;
			scrollbar-width: none;
		}

		/* Stays in view at the end of the row, over the chips that scroll under it */
		.chip--clear,
		.chip--clear:hover {
			position: sticky;
			right: -10px;
			padding: 0 12px;
			border-radius: 0;
			background-color: var(--gray);
			box-shadow: -8px 0 8px var(--gray);
		}

		.date input {
			font-size: 1.6rem;
		}
	}

	@media (max-width: 400px) {
		.date input {
			padding: 0 8px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		input,
		select,
		button,
		.chip--dates svg {
			transition: none;
		}
	}
</style>
