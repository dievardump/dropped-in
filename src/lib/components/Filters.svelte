<script lang="ts">
	import { untrack } from 'svelte';
	import { getTrackList, getUi } from '#lib/context.ts';
	import { datePart } from '#lib/format.ts';
	import { MAX_SEARCH_LENGTH } from '#lib/search-params.ts';
	import type { Filters, SiteConfig } from '#lib/types.ts';

	let { config }: { config: SiteConfig } = $props();

	const list = getTrackList();
	const ui = getUi();

	const minDate = $derived(datePart(config.firstPostedAt));
	const maxDate = $derived(datePart(config.lastPostedAt));

	const applied = $derived<Filters>({
		...list.filters,
		date_after: list.filters.date_after || minDate,
		date_before: list.filters.date_before || maxDate
	});

	const form = $state(untrack(() => ({ ...applied })));

	const changed = $derived(
		form.facebook_page !== applied.facebook_page ||
			form.search_text !== applied.search_text ||
			form.date_after !== applied.date_after ||
			form.date_before !== applied.date_before ||
			form.order !== applied.order ||
			form.order_type !== applied.order_type
	);

	function submit(event: SubmitEvent): void {
		event.preventDefault();
		// The enter key also submits while the button is hidden.
		if (!changed) return;
		// An emptied date means no limit.
		form.date_after ||= minDate;
		form.date_before ||= maxDate;
		void list.applyFilters({ ...form });
		ui.toggleFilters();
	}
</script>

<!-- inert: a closed panel is only moved off screen, the keyboard must not reach it -->
<div class={['filters-wrapper', { visible: ui.filters }]} inert={!ui.filters}>
	<button
		type="button"
		class="filters__close"
		aria-label="Close filters"
		onclick={ui.toggleFilters}
	>
		X
	</button>
	<form class="filters" onsubmit={submit}>
		<section>
			<h3>Filters</h3>
			<div class="row">
				<select name="facebook_page" aria-label="Facebook page" bind:value={form.facebook_page}>
					<option value="">All facebook pages</option>
					{#each Object.values(config.pages) as page (page.id)}
						<option value={page.slug}>{page.name}</option>
					{/each}
				</select>
			</div>
			<div class="row">
				<label for="search_text">Search in post content or track title</label>
				<input
					id="search_text"
					type="text"
					name="search_text"
					maxlength={MAX_SEARCH_LENGTH}
					bind:value={form.search_text}
					placeholder="Content filter"
				/>
			</div>
			<div class="row">
				Posted between
				<div class="dates">
					<input
						type="date"
						name="date_after"
						aria-label="Posted after"
						bind:value={form.date_after}
						min={minDate}
						max={form.date_before || maxDate}
					/>
					and
					<input
						type="date"
						name="date_before"
						aria-label="Posted before"
						bind:value={form.date_before}
						min={form.date_after || minDate}
						max={maxDate}
					/>
				</div>
			</div>
		</section>
		<section>
			<h3>Order by</h3>
			<div class="row order">
				<div class="order__element">
					<input id="order_date" type="radio" bind:group={form.order} value="date" />
					<label for="order_date">last play date</label>
				</div>
				<div class="order__element">
					<input id="order_count" type="radio" bind:group={form.order} value="count" />
					<label for="order_count">most played</label>
				</div>
			</div>
			<h3>Order type</h3>
			<div class="row order">
				<div class="order__element">
					<input id="order_type_desc" type="radio" bind:group={form.order_type} value="desc" />
					<label for="order_type_desc">descending</label>
				</div>
				<div class="order__element">
					<input id="order_type_asc" type="radio" bind:group={form.order_type} value="asc" />
					<label for="order_type_asc">ascending</label>
				</div>
			</div>
			<div class="row buttons">
				<button hidden={!changed} type="submit">Validate</button>
			</div>
		</section>
	</form>
</div>

<style>
	section + section {
		margin-top: 30px;
	}

	.filters-wrapper {
		position: absolute;
		top: 0;
		left: -100%;
		height: 100%;
		width: 100%;
		transition: left 0.5s;
		overflow: hidden;
		z-index: 2;
	}

	.filters-wrapper.visible {
		left: 0;
	}

	.filters {
		background-color: var(--gamma);
		border: 1px solid var(--white);
		color: var(--white);
		height: 100%;
		width: 90%;
		padding: 10px;
		overflow: auto;
	}

	.filters__close {
		position: absolute;
		top: 5px;
		right: calc(10% + 5px);
	}

	select {
		line-height: 35px;
		height: 35px;
		width: 265px;
	}

	input[type='text'] {
		border: 1px solid var(--gamma);
		display: block;
	}

	input[type='text'],
	::placeholder {
		padding-left: 5px;
		line-height: 35px;
	}

	::placeholder {
		font-size: 0.8em;
	}

	label + input {
		margin-top: 5px;
	}

	button {
		background-color: var(--white);
		color: var(--green);
	}

	button:hover {
		background-color: var(--green);
		color: var(--white);
		border: 1px solid var(--white);
	}

	.dates {
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.dates input {
		font-size: 1.3rem;
		height: 30px;
		line-height: 30px;
		margin: 0 5px;
	}

	.row + .row,
	.row + h3 {
		margin-top: 15px;
	}

	.buttons {
		text-align: center;
	}

	.order input {
		display: none;
	}

	.order {
		display: flex;
		flex-direction: row;
	}

	.order__element {
		margin-right: 30px;
		display: flex;
		flex-direction: row;
		align-items: center;
	}

	.order input + label {
		transition: all 0.4s;
		padding-left: 25px;
		position: relative;
		vertical-align: middle;
		cursor: pointer;
	}

	.order input + label::before,
	.order input + label::after {
		content: '';
		display: inline-block;
		width: 15px;
		height: 15px;
		border-radius: 50%;
		background-color: var(--white);
		position: absolute;
		top: 50%;
		left: 0;
		transform: translateY(-50%);
		z-index: 1;
	}

	.order input + label::after {
		width: 9px;
		height: 9px;
		left: 3px;
		background-color: var(--gamma);
		z-index: 2;
		opacity: 1;
		transition: opacity 0.4s;
	}

	.order input:not(:checked) + label::after {
		opacity: 0;
	}
</style>
