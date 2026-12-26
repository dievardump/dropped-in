import { DEFAULT_FILTERS } from './search-params.ts';
import type { Filters, SearchPage, Track } from './types.ts';

export type FetchPage = (page: number, filters: Filters) => Promise<SearchPage>;

/** Load the next page when a track this close to the end is selected. */
const PREFETCH_DISTANCE = 3;

/** The filtered list of tracks, loaded page by page, and what comes before and after a track. */
export class TrackList {
	readonly #fetchPage: FetchPage;
	#request = 0;
	#pending: Promise<void> | null = null;

	filters = $state.raw<Filters>(DEFAULT_FILTERS);
	tracks = $state.raw<Track[]>([]);
	total = $state(0);
	page = $state(0);
	lastPage = $state(0);
	fetching = $state(false);
	error = $state<string | null>(null);
	/** True while `tracks` still come from older filters, because the new ones are not loaded. */
	#outdated = $state(false);

	hasMore = $derived(this.#outdated || this.page < this.lastPage);
	loaded = $derived(this.page > 0);

	constructor(fetchPage: FetchPage) {
		this.#fetchPage = fetchPage;
	}

	/** Uses the first page rendered by the server, unless a list is already there. */
	start(first: SearchPage): void {
		// Not `loaded`: during server rendering, a derived value read too early stays as it was.
		if (this.page === 0) this.#show(first, []);
	}

	applyFilters(filters: Filters): Promise<void> {
		this.filters = filters;
		this.#outdated = true;
		return this.#load(1);
	}

	/**
	 * Safe to call at any time: does nothing at the end, and joins a load already running.
	 * After a failure, asks for the same page again.
	 */
	loadNext(): Promise<void> {
		if (this.#pending) return this.#pending;
		return this.hasMore ? this.#load(this.#outdated ? 1 : this.page + 1) : Promise.resolve();
	}

	async loadAround(trackId: number): Promise<void> {
		const index = this.#indexOf(trackId);
		if (index >= this.tracks.length - PREFETCH_DISTANCE) await this.loadNext();
	}

	/** Targets of the previous and next links. Past either end, they lead to the first track. */
	neighbours(trackId: number): { previous: Track | null; next: Track | null } {
		const first = this.tracks[0] ?? null;
		const index = this.#indexOf(trackId);
		if (index === -1) return { previous: first, next: first };
		return {
			previous: this.tracks[index - 1] ?? first,
			next: this.tracks[index + 1] ?? first
		};
	}

	/** The track to play when this one ends, or null at the very end of the list. */
	async following(trackId: number): Promise<Track | null> {
		// Twice when the first load replaces a list left by older filters.
		while (this.#indexOf(trackId) === this.tracks.length - 1 && this.hasMore) {
			await this.loadNext();
			if (this.error) break;
		}
		return this.tracks[this.#indexOf(trackId) + 1] ?? null;
	}

	#indexOf(trackId: number): number {
		return this.tracks.findIndex((track) => track.id === trackId);
	}

	#load(page: number): Promise<void> {
		const request = ++this.#request;
		const previous = page === 1 ? [] : this.tracks;
		this.fetching = true;
		this.error = null;

		const pending = this.#fetchPage(page, this.filters)
			.then(
				(result) => {
					// A newer request (other filters) has replaced this one.
					if (request === this.#request) this.#show(result, previous);
				},
				(error: unknown) => {
					if (request === this.#request) {
						this.error = error instanceof Error ? error.message : 'Unknown error';
					}
				}
			)
			.finally(() => {
				if (request !== this.#request) return;
				this.fetching = false;
				this.#pending = null;
			});
		this.#pending = pending;
		return pending;
	}

	#show(result: SearchPage, previous: Track[]): void {
		this.tracks = [...previous, ...result.data];
		this.total = result.total;
		this.page = result.page;
		this.lastPage = result.lastPage;
		this.#outdated = false;
	}
}
