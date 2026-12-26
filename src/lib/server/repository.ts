import type { Pool, RowDataPacket } from 'mysql2/promise';
import type { SearchQuery } from '../search-params.ts';
import type { ArchiveConfig, FacebookPage, FullTrack, Post, SearchPage, Track } from '../types.ts';

export const PER_PAGE = 20;

const TRACK_COLUMNS = [
	'id',
	'created_at',
	'updated_at',
	'link',
	'title',
	'provider',
	'provider_object_id',
	'thumbnail_url',
	'count',
	'last_posted'
]
	.map((name) => `t.\`${name}\``)
	.join(', ');

// fb_user_id is left out on purpose: it must never leave the database. Neither must facebook_id, whose
// first half is the owner of the post: the page, or sometimes the person who posted. Only posts owned
// by a page get a link.
const POST_COLUMNS = `id, created_at, updated_at,
	IF(
		SUBSTRING_INDEX(fb_posts.facebook_id, '_', 1) IN (SELECT fb_pages.facebook_id FROM fb_pages),
		CONCAT('http://facebook.com/', fb_posts.facebook_id),
		NULL
	) AS facebook_url,
	name, message, \`fulltext\`, fb_page_id, track_id`;

/** A result that contradicts itself. A human has to look at it, it is never corrected silently. */
export class InvariantError extends Error {
	override name = 'InvariantError';

	constructor(invariant: string, expected: number, actual: number) {
		super(`${invariant}: expected ${expected}, got ${actual}`);
	}
}

/** The rows of a page must be exactly those the separately counted total leaves for it. */
export function assertPageMatchesTotal(total: number, page: number, rows: number): void {
	const expected = Math.min(PER_PAGE, Math.max(0, total - (page - 1) * PER_PAGE));
	if (rows !== expected) throw new InvariantError(`rows on page ${page}`, expected, rows);
}

export class ArchiveRepository {
	readonly #db: Pool;

	constructor(db: Pool) {
		this.#db = db;
	}

	async config(): Promise<ArchiveConfig> {
		const [pages, first, last, posts_count, tracks_count] = await Promise.all([
			this.#rows<FacebookPage>('SELECT id, facebook_id, name, slug FROM fb_pages ORDER BY id'),
			this.#rows<Post>(`SELECT ${POST_COLUMNS} FROM fb_posts ORDER BY created_at, id LIMIT 1`),
			this.#rows<Post>(`SELECT ${POST_COLUMNS} FROM fb_posts ORDER BY created_at DESC, id LIMIT 1`),
			this.#count('SELECT COUNT(id) AS total FROM fb_posts'),
			this.#count('SELECT COUNT(id) AS total FROM tracks')
		]);

		return {
			pages: Object.fromEntries(pages.map((page) => [page.id, page])),
			posts: { first: first[0] ?? null, last: last[0] ?? null },
			stats: { posts_count, tracks_count }
		};
	}

	async search(query: SearchQuery): Promise<SearchPage> {
		const { where, values } = await this.#conditions(query);
		const direction = query.order_type === 'asc' ? 'ASC' : 'DESC';
		// "last play date" is the latest matching post. Equal values are sorted by id, to keep pages stable.
		const sort = query.order === 'date' ? 'MAX(created_at)' : 'COUNT(id)';

		const [total, data] = await Promise.all([
			this.#count(`SELECT COUNT(DISTINCT track_id) AS total FROM fb_posts ${where}`, values),
			this.#rows<Track>(
				`SELECT ${TRACK_COLUMNS}
				FROM (
					SELECT track_id, ${sort} AS sort_value
					FROM fb_posts ${where}
					GROUP BY track_id
					ORDER BY sort_value ${direction}, track_id
					LIMIT ? OFFSET ?
				) AS matches
				JOIN tracks AS t ON t.id = matches.track_id
				ORDER BY matches.sort_value ${direction}, matches.track_id`,
				[...values, PER_PAGE, (query.page - 1) * PER_PAGE]
			)
		]);

		assertPageMatchesTotal(total, query.page, data.length);

		return {
			total,
			perPage: PER_PAGE,
			lastPage: Math.ceil(total / PER_PAGE),
			page: query.page,
			data
		};
	}

	async track(id: number): Promise<FullTrack | null> {
		const [tracks, posts] = await Promise.all([
			this.#rows<Track>(`SELECT ${TRACK_COLUMNS} FROM tracks AS t WHERE t.id = ?`, [id]),
			this.#rows<Post>(
				`SELECT ${POST_COLUMNS} FROM fb_posts WHERE track_id = ? ORDER BY created_at DESC, id`,
				[id]
			)
		]);
		const track = tracks[0];
		return track ? { ...track, posts, full: true } : null;
	}

	async #conditions(query: SearchQuery): Promise<{ where: string; values: (string | number)[] }> {
		const conditions = ['track_id IS NOT NULL'];
		const values: (string | number)[] = [];

		if (query.facebook_page) {
			const [page] = await this.#rows<{ id: number }>('SELECT id FROM fb_pages WHERE slug = ?', [
				query.facebook_page
			]);
			// Like the old API, an unknown page does not filter anything.
			if (page) {
				conditions.push('fb_page_id = ?');
				values.push(page.id);
			}
		}
		if (query.date_after) {
			conditions.push('created_at > ?');
			values.push(query.date_after);
		}
		if (query.date_before) {
			// Kept from the old API: midnight, so the chosen day itself is excluded.
			conditions.push('created_at < ?');
			values.push(query.date_before);
		}
		if (query.search_text) {
			conditions.push('MATCH (`fulltext`) AGAINST (?)');
			values.push(query.search_text);
		}

		return { where: `WHERE ${conditions.join(' AND ')}`, values };
	}

	async #rows<Row>(sql: string, values: (string | number)[] = []): Promise<Row[]> {
		const [rows] = await this.#db.query<(Row & RowDataPacket)[]>(sql, values);
		return rows;
	}

	async #count(sql: string, values: (string | number)[] = []): Promise<number> {
		const rows = await this.#rows<{ total: number }>(sql, values);
		return rows.reduce((sum, row) => sum + row.total, 0);
	}
}
