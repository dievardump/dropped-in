<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { getTrackList, getUi } from '#lib/context.ts';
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
	const ui = getUi();

	const minDate = $derived(datePart(config.firstPostedAt));
	const maxDate = $derived(datePart(config.lastPostedAt));
	// Derived, to change only when that date does.
	const dateAfter = $derived(list.filters.date_after);
	const dateBefore = $derived(list.filters.date_before);

	/** What is typed, which can be ahead of the applied filters. */
	let search = $state(untrack(() => list.filters.search_text));
	let errors = $state({ date_after: '', date_before: '' });

	/** Shown on the button, as closed filters are easily forgotten. */
	const active = $derived(
		[list.filters.facebook_page, list.filters.date_after, list.filters.date_before].filter(Boolean)
			.length
	);
	const hasErrors = $derived(errors.date_after !== '' || errors.date_before !== '');
	const canClear = $derived(active > 0 || search !== '' || hasErrors);

	let searchInput: HTMLInputElement;
	let allChip: HTMLButtonElement;
	let dates: HTMLElement;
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

	/** A date being typed is invalid for a while: this only complains once it is left like that. */
	function checkDate(input: HTMLInputElement, name: 'date_after' | 'date_before'): void {
		errors[name] = input.validity.valid
			? ''
			: `Enter a full date, from ${input.min} to ${input.max} (year-month-day).`;
		if (input.validity.valid) apply({ [name]: input.value });
	}

	function clearAll(): void {
		search = '';
		errors = { date_after: '', date_before: '' };
		// An invalid date was never applied: only the field knows about it.
		for (const input of dates.querySelectorAll('input')) input.value = '';
		apply({ facebook_page: '', date_after: '', date_before: '' });
		// The button that was clicked disappears.
		allChip.focus();
	}

	const applied = {
		date_after: () => dateAfter,
		date_before: () => dateBefore
	};

	const showApplied =
		(name: 'date_after' | 'date_before'): Attachment<HTMLInputElement> =>
		(input) => {
			input.value = applied[name]();
		};
</script>

<!-- `value` would be written again with every other attribute, erasing a date being corrected -->
{#snippet dateInput(name: 'date_after' | 'date_before', label: string, min: string, max: string)}
	<div class="field">
		<label for={name}>{label}</label>
		<input
			type="date"
			id={name}
			{name}
			{@attach showApplied(name)}
			{min}
			{max}
			aria-invalid={errors[name] !== ''}
			aria-describedby="{name}-error"
			onchange={({ currentTarget }) => {
				if (currentTarget.validity.valid) checkDate(currentTarget, name);
			}}
			onblur={({ currentTarget }) => checkDate(currentTarget, name)}
		/>
		<p class="field__error" id="{name}-error" role="status">{errors[name]}</p>
	</div>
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
				aria-label="Search tracks or posts"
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
		<button
			type="button"
			class={['chip', 'toggle', { open: ui.filters }]}
			aria-expanded={ui.filters}
			aria-controls="filters-panel"
			onclick={ui.toggleFilters}
		>
			Filters
			{#if active > 0}
				<span class="toggle__count">{active}<span class="visually-hidden"> active</span></span>
			{/if}
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M6 9l6 6 6-6" />
			</svg>
		</button>
	</div>

	<div class="panel" id="filters-panel" hidden={!ui.filters}>
		<div class="filters__row">
			<label class="sort">
				Sort by
				<span class="sort__select">
					<select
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
				</span>
			</label>
			{#if canClear}
				<button type="button" class="chip chip--clear" onclick={clearAll}>Clear</button>
			{/if}
		</div>

		<div class="chips" role="group" aria-label="Facebook page">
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
		</div>

		<div class="dates" bind:this={dates}>
			{@render dateInput(
				'date_after',
				'Posted after',
				minDate,
				list.filters.date_before || maxDate
			)}
			{@render dateInput(
				'date_before',
				'Posted before',
				list.filters.date_after || minDate,
				maxDate
			)}
		</div>
	</div>
</div>

<style>
	.filters {
		flex: 0 0 auto;
		padding: 8px 12px 0;
		color-scheme: dark;
	}

	.panel:not([hidden]) {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-top: 8px;
	}

	/* With large text, the controls go on separate lines */
	.filters__row,
	.chips,
	.dates {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.search {
		flex: 1 1 16rem;
		position: relative;
		display: flex;
		align-items: center;
		min-width: 0;
	}

	svg {
		flex: 0 0 auto;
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
		color: var(--alpha);
	}

	.search__icon {
		left: 14px;
	}

	.sort svg {
		top: 50%;
		right: 12px;
		width: 16px;
		height: 16px;
		transform: translateY(-50%);
	}

	input,
	select {
		min-height: 44px;
		border: 1px solid var(--line);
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
		padding: 0 44px 0 40px;
		font-size: 1.6rem;
		text-overflow: ellipsis;
		appearance: none;
	}

	.search input::placeholder {
		font-size: 1.4rem;
		color: var(--alpha);
		opacity: 1;
	}

	.search input::-webkit-search-cancel-button {
		display: none;
	}

	.search__clear,
	.search__clear:hover {
		position: absolute;
		right: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--alpha);
		transition: color 0.2s;
	}

	.search__clear:hover {
		color: var(--white);
	}

	.sort {
		flex: 1 1 auto;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 10px;
		font-size: 1.3rem;
	}

	.sort__select {
		position: relative;
	}

	select {
		appearance: none;
		padding: 0 34px 0 16px;
		font: 400 1.4rem / 1.2 sans-serif;
		cursor: pointer;
	}

	/* The list of choices takes its colours from the options in some browsers */
	option {
		background-color: #2a2a2a;
		color: var(--white);
	}

	.chip {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 16px;
		border: 1px solid transparent;
		border-radius: 999px;
		background-color: rgba(255, 255, 255, 0.08);
		color: #e8e8e8;
		font: 500 1.4rem / 1.2 sans-serif;
		transition: background-color 0.2s;
	}

	.chip:hover {
		border-color: transparent;
		background-color: rgba(255, 255, 255, 0.12);
		color: var(--white);
	}

	.chip.active,
	.chip.active:hover {
		background-color: var(--green);
		color: var(--gray);
		font-weight: 700;
	}

	.toggle {
		padding-right: 12px;
	}

	.toggle__count {
		min-width: 2rem;
		padding: 0 0.5rem;
		border-radius: 999px;
		background-color: var(--green);
		color: var(--gray);
		font-size: 1.3rem;
		font-weight: 700;
		line-height: 2rem;
		text-align: center;
	}

	.toggle svg {
		width: 16px;
		height: 16px;
		transition: transform 0.2s;
	}

	.toggle.open svg {
		transform: rotate(180deg);
	}

	.chip--clear,
	.chip--clear:hover {
		background: none;
		text-decoration: underline;
		padding: 0 8px;
	}

	.field {
		flex: 1 1 14rem;
		min-width: 0;
		font-size: 1.3rem;
		line-height: 1.6;
	}

	.field input {
		display: block;
		width: 100%;
		min-width: 0;
		padding: 0 12px;
		font-size: 1.6rem;
	}

	.field input[aria-invalid='true'] {
		border: 2px solid #ffb4a8;
	}

	.field__error {
		margin: 0;
		color: #ffb4a8;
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

	/* Backgrounds are not drawn there */
	@media (forced-colors: active) {
		.chip.active {
			forced-color-adjust: none;
			background-color: Highlight;
			color: HighlightText;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		input,
		select,
		button,
		.toggle svg {
			transition: none;
		}
	}
</style>
