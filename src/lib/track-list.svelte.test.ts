import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS } from './search-params.ts';
import { TrackList, type FetchPage } from './track-list.svelte.ts';
import type { SearchPage, Track } from './types.ts';

const PER_PAGE = 5;

function track(id: number): Track {
	return {
		id,
		created_at: null,
		updated_at: null,
		link: null,
		title: `Track ${id}`,
		provider: 'YouTube',
		provider_object_id: 'x',
		thumbnail_url: null,
		count: 1,
		last_posted: null
	};
}

/** Pages of an in-memory archive: tracks 1 to `total`. */
function pageOf(total: number, page: number): SearchPage {
	const ids = Array.from({ length: total }, (_, index) => index + 1);
	return {
		total,
		perPage: PER_PAGE,
		lastPage: Math.ceil(total / PER_PAGE),
		page,
		data: ids.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(track)
	};
}

function setup(total: number) {
	const requested: number[] = [];
	const list = new TrackList((page) => {
		requested.push(page);
		return Promise.resolve(pageOf(total, page));
	});
	list.start(pageOf(total, 1));
	return { list, requested };
}

const ids = (list: TrackList) => list.tracks.map(({ id }) => id);

describe('loading', () => {
	it('starts empty', () => {
		const list = new TrackList(() => Promise.reject(new Error('unused')));
		expect([list.loaded, list.hasMore, list.total]).toEqual([false, false, 0]);
		expect(list.neighbours(1)).toEqual({ previous: null, next: null });
	});

	it('keeps the list already loaded when the first page arrives again', async () => {
		const { list } = setup(12);
		await list.loadNext();
		list.start(pageOf(12, 1));
		expect(list.tracks).toHaveLength(10);
	});

	it('loads every page, then stops', async () => {
		const { list, requested } = setup(12);
		for (let i = 0; i < 5; i++) await list.loadNext();
		expect(ids(list)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(requested).toEqual([2, 3]);
		expect(list.hasMore).toBe(false);
	});

	it('loads a page once when asked twice at the same time', async () => {
		const { list, requested } = setup(12);
		const loads = [list.loadNext(), list.loadNext()];
		expect(list.fetching).toBe(true);
		await Promise.all(loads);
		expect(requested).toEqual([2]);
		expect(list.fetching).toBe(false);
	});

	it.each([
		[new Error('offline'), 'offline'],
		['odd', 'Unknown error']
	])('keeps the tracks after a failure, and can try again', async (failure, message) => {
		let fail = true;
		const list = new TrackList((page) =>
			// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
			fail ? Promise.reject(failure) : Promise.resolve(pageOf(12, page))
		);
		list.start(pageOf(12, 1));

		await list.loadNext();
		expect([list.error, list.fetching, list.tracks.length]).toEqual([message, false, 5]);

		fail = false;
		await list.loadNext();
		expect([list.error, list.tracks.length]).toEqual([null, 10]);
	});
});

describe('filters', () => {
	it('starts again from the first page', async () => {
		const { list, requested } = setup(12);
		await list.loadNext();
		await list.applyFilters({ ...DEFAULT_FILTERS, search_text: 'dub' });
		expect(requested).toEqual([2, 1]);
		expect(list.tracks).toHaveLength(5);
		expect(list.filters.search_text).toBe('dub');
	});

	it.each(['success', 'failure'])(
		'ignores the late %s of a request made with older filters',
		async (outcome) => {
			let settleOld = () => {};
			const fetchPage: FetchPage = (page, filters) =>
				filters.search_text === 'old'
					? new Promise((resolve, reject) => {
							settleOld = () =>
								outcome === 'success' ? resolve(pageOf(50, page)) : reject(new Error('late'));
						})
					: Promise.resolve(pageOf(3, page));
			const list = new TrackList(fetchPage);

			const old = list.applyFilters({ ...DEFAULT_FILTERS, search_text: 'old' });
			await list.applyFilters({ ...DEFAULT_FILTERS, search_text: 'new' });
			settleOld();
			await old;

			expect([list.total, list.error, list.fetching]).toEqual([3, null, false]);
		}
	);

	describe('that fail to load', () => {
		/** Tracks 1 to 5 without a filter, 1 to 12 with one. Requests fail while `broken` is true. */
		async function failedFilter() {
			const server = { broken: true, requested: [] as number[] };
			const list = new TrackList((page) => {
				server.requested.push(page);
				return server.broken
					? Promise.reject(new Error('offline'))
					: Promise.resolve(pageOf(12, page));
			});
			list.start(pageOf(5, 1));
			await list.applyFilters({ ...DEFAULT_FILTERS, search_text: 'dub' });
			return { list, server };
		}

		it('keep the old tracks and offer to try again, even after the last page', async () => {
			const { list } = await failedFilter();
			expect([list.error, list.hasMore, ids(list)]).toEqual(['offline', true, [1, 2, 3, 4, 5]]);
		});

		it('are tried again from the first page, which replaces the old tracks', async () => {
			const { list, server } = await failedFilter();
			await list.loadNext();
			server.broken = false;
			await list.loadNext();
			expect(server.requested).toEqual([1, 1, 1]);
			expect([list.error, list.total, ids(list)]).toEqual([null, 12, [1, 2, 3, 4, 5]]);

			server.broken = true;
			await list.loadNext();
			server.broken = false;
			await list.loadNext();
			expect(server.requested).toEqual([1, 1, 1, 2, 2]);
			expect(ids(list)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
		});

		it.each([
			['inside the old list', true, 2, 3, [1]],
			['at the end of the old list, still offline', true, 5, undefined, [1, 1]],
			['at the end of the old list, back online', false, 5, 6, [1, 1, 2]]
		])('leave playback working %s', async (_, broken, id, expected, requested) => {
			const { list, server } = await failedFilter();
			server.broken = broken;
			expect((await list.following(id))?.id).toBe(expected);
			expect(server.requested).toEqual(requested);
		});

		it('are loaded when a track near the end is opened', async () => {
			const { list, server } = await failedFilter();
			server.broken = false;
			await list.loadAround(5);
			expect([list.total, ids(list)]).toEqual([12, [1, 2, 3, 4, 5]]);
		});
	});
});

describe('neighbours', () => {
	it.each([
		['the first track', 1, 1, 2],
		['a track in the middle', 3, 2, 4],
		['the last loaded track', 5, 4, 1],
		['a track outside the list', 99, 1, 1]
	])('of %s', (_, id, previous, next) => {
		const { list } = setup(5);
		const found = list.neighbours(id);
		expect([found.previous?.id, found.next?.id]).toEqual([previous, next]);
	});
});

describe('automatic playback', () => {
	it.each([
		['the next track', 12, 2, 3],
		['the first track of a page not loaded yet', 12, 5, 6],
		['the first track after one outside the list', 12, 99, 1],
		['nothing at the very end', 5, 5, undefined]
	])('plays %s', async (_, total, id, expected) => {
		const { list } = setup(total);
		expect((await list.following(id))?.id).toBe(expected);
	});

	it('plays nothing when the list is empty', async () => {
		const { list } = setup(0);
		expect(await list.following(1)).toBeNull();
	});

	it.each([
		[2, []],
		[3, [2]],
		[5, [2]],
		[99, []]
	])('prefetches near the end: track %i requests %j', async (id, expected) => {
		const { list, requested } = setup(12);
		await list.loadAround(id);
		expect(requested).toEqual(expected);
	});

	it('still scrolls after playback loaded a page (the old site got stuck)', async () => {
		const { list } = setup(12);
		await list.loadAround(5);
		await list.loadNext();
		expect(list.tracks).toHaveLength(12);
	});
});
