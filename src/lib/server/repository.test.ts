import type { Pool } from 'mysql2/promise';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS } from '../search-params.ts';
import type { Filters } from '../types.ts';
import { connect } from './database.ts';
import { ArchiveRepository, assertPageMatchesTotal, InvariantError } from './repository.ts';

// Runs against a real MariaDB filled with the invented data of db/init.
const options = {
	host: process.env.DB_HOST ?? 'localhost',
	port: Number(process.env.DB_PORT ?? 3306),
	user: process.env.DB_USER ?? '',
	password: process.env.DB_PASSWORD ?? '',
	database: process.env.DB_NAME ?? ''
};

let db: Pool;
let archive: ArchiveRepository;

beforeAll(() => {
	db = connect(options);
	archive = new ArchiveRepository(db);
});
afterAll(() => db.end());

const range = (from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, index) => from + index);

async function search(filters: Partial<Filters>, page = 1) {
	const result = await archive.search({ page, ...DEFAULT_FILTERS, ...filters });
	return { ...result, ids: result.data.map(({ id }) => id) };
}

describe('search', () => {
	it.each([
		[1, [40, ...range(1, 19)]],
		[2, range(20, 39)],
		// The old site rounded lastPage down and never showed these.
		[3, range(41, 45)],
		[4, []]
	])('sorts by latest post, page %i', async (page, ids) => {
		expect(await search({}, page)).toMatchObject({
			total: 45,
			perPage: 20,
			lastPage: 3,
			page,
			ids
		});
	});

	it('returns the fields of the old API', async () => {
		const { data } = await search({});
		expect(data[1]).toEqual({
			id: 1,
			created_at: '2020-01-01 10:00:00',
			updated_at: '2020-01-01 10:00:00',
			link: 'https://example.com/track/1',
			title: 'Artist 01 - Invented Song 1',
			provider: 'YouTube',
			provider_object_id: 'M7lc1UVf-VE',
			thumbnail_url: '/android-chrome-192x192.png',
			count: 1,
			last_posted: null
		});
	});

	it.each<[string, Partial<Filters>, number, number[]]>([
		['oldest first', { order_type: 'asc' }, 45, [45, 44, 43]],
		['most played', { order: 'count' }, 45, [10, 40, 1, 2]],
		['least played', { order: 'count', order_type: 'asc' }, 45, [1, 2, 3]],
		['one page', { facebook_page: 'red-room' }, 22, [40, 2, 4]],
		['an unknown page, ignored', { facebook_page: 'nowhere' }, 45, [40, 1, 2]],
		['a text', { search_text: 'midnight' }, 5, [9, 18, 27, 36, 45]],
		['a text found nowhere', { search_text: 'zzzzzz' }, 0, []],
		['SQL in a text', { search_text: "'); DROP TABLE tracks; --" }, 0, []],
		[
			'dates: the first day is included, the last one is not',
			{ date_after: '2017-06-01', date_before: '2017-06-10' },
			9,
			range(22, 30)
		],
		[
			'dates that hide the latest post of a track: its older post counts',
			{ date_before: '2017-07-01' },
			45,
			[1, 2, 3]
		],
		[
			'everything at once',
			{
				facebook_page: 'blue-room',
				search_text: 'midnight',
				date_after: '2017-05-01',
				date_before: '2017-06-20',
				order_type: 'asc'
			},
			2,
			[45, 27]
		]
	])('filters: %s', async (_, filters, total, firstIds) => {
		const result = await search(filters);
		expect(result.total).toBe(total);
		expect(result.ids.slice(0, firstIds.length)).toEqual(firstIds);
	});
});

describe('invariant', () => {
	it.each([
		[45, 1, 20],
		[45, 3, 5],
		[45, 4, 0],
		[0, 1, 0]
	])('total %i, page %i, %i rows is coherent', (total, page, rows) => {
		expect(() => assertPageMatchesTotal(total, page, rows)).not.toThrow();
	});

	it.each([
		[45, 1, 19],
		[45, 3, 6],
		[0, 1, 1]
	])('total %i, page %i, %i rows is refused', (total, page, rows) => {
		expect(() => assertPageMatchesTotal(total, page, rows)).toThrow(InvariantError);
	});
});

describe('track', () => {
	it('comes with its posts, latest first', async () => {
		const track = await archive.track(40);
		expect(track).toMatchObject({ id: 40, count: 2, full: true });
		expect(track?.posts.map(({ created_at }) => created_at)).toEqual([
			'2017-07-01 08:30:05',
			'2017-05-22 12:00:00'
		]);
	});

	it.each([
		['the page: linked', 8, 'http://facebook.com/100000000000001_8'],
		['the person who posted: not linked', 7, null]
	])('a post whose Facebook id starts with %s', async (_, id, url) => {
		expect((await archive.track(id))?.posts[0]?.facebook_url).toBe(url);
	});

	it('is null when unknown', async () => {
		expect(await archive.track(9999)).toBeNull();
	});
});

it('describes the archive', async () => {
	expect(await archive.config()).toMatchObject({
		pages: {
			1: { id: 1, facebook_id: '100000000000001', name: 'Red Room Music', slug: 'red-room' },
			2: { id: 2, slug: 'blue-room' }
		},
		posts: {
			first: { created_at: '2016-01-02 00:00:00', track_id: 10 },
			last: { created_at: '2017-07-01 08:30:05', track_id: 40 }
		},
		stats: { posts_count: 50, tracks_count: 45 }
	});
});

describe('empty archive', () => {
	it('has no first or last post', async () => {
		const empty = connect({ ...options, database: 'dropped_in_empty' });
		try {
			expect(await new ArchiveRepository(empty).config()).toEqual({
				pages: {},
				posts: { first: null, last: null },
				stats: { posts_count: 0, tracks_count: 0 }
			});
		} finally {
			await empty.end();
		}
	});
});

describe('who posted stays secret', () => {
	it('no answer contains fb_user_id, nor the id of a person', async () => {
		const answers = JSON.stringify([
			await archive.config(),
			await archive.track(40),
			await archive.track(7),
			await archive.search({ page: 1, ...DEFAULT_FILTERS })
		]);
		expect(answers).not.toContain('fb_user');
		expect(answers).not.toContain('900000000000009');
	});

	it.each(['SELECT fb_user_id FROM fb_posts', 'SELECT * FROM fb_users', 'SELECT * FROM fb_posts'])(
		'the database refuses: %s',
		async (sql) => {
			await expect(db.query(sql)).rejects.toThrow(/denied/);
		}
	);

	it('the database refuses to write', async () => {
		await expect(db.query('DELETE FROM tracks')).rejects.toThrow(/denied/);
	});
});

it('reports an unreachable database', async () => {
	const nowhere = connect({ ...options, host: '127.0.0.1', port: 1 });
	await expect(new ArchiveRepository(nowhere).track(1)).rejects.toThrow('ECONNREFUSED');
	// Closing also reports the connection that never opened.
	await Promise.allSettled([nowhere.end()]);
});
