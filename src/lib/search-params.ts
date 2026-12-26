import * as v from 'valibot';
import type { Filters } from './types.ts';

export const MAX_SEARCH_LENGTH = 200;

export const DEFAULT_FILTERS: Readonly<Filters> = {
	facebook_page: '',
	search_text: '',
	date_after: '',
	date_before: '',
	order: 'date',
	order_type: 'desc'
};

const date = v.optional(
	v.union([v.literal(''), v.pipe(v.string(), v.isoDate(), v.check(isRealDate))]),
	''
);

/** 2017-02-31 has the right shape but does not exist. */
function isRealDate(value: string): boolean {
	const parsed = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

/** Like the old API: an unusable page or order falls back to a default instead of failing. */
const SearchParams = v.object({
	page: v.fallback(
		v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(1), v.maxValue(1_000_000)),
		1
	),
	facebook_page: v.optional(v.pipe(v.string(), v.maxLength(255)), ''),
	search_text: v.optional(v.pipe(v.string(), v.maxLength(MAX_SEARCH_LENGTH)), ''),
	date_after: date,
	date_before: date,
	order: v.pipe(
		v.optional(v.string(), 'date'),
		v.transform((value): Filters['order'] => (value === 'date' || value === '' ? 'date' : 'count'))
	),
	order_type: v.pipe(
		v.optional(v.string(), 'desc'),
		v.transform((value): Filters['order_type'] => (value === 'asc' ? 'asc' : 'desc'))
	)
});

export type SearchQuery = v.InferOutput<typeof SearchParams>;

export type ParsedSearch =
	{ success: true; query: SearchQuery } | { success: false; invalid: string[] };

export function parseSearchParams(params: URLSearchParams): ParsedSearch {
	const result = v.safeParse(SearchParams, Object.fromEntries(params));
	if (result.success) return { success: true, query: result.output };
	return {
		success: false,
		invalid: [...new Set(result.issues.map((issue) => String(v.getDotPath(issue))))]
	};
}

const TrackId = v.pipe(
	v.string(),
	v.regex(/^[1-9]\d{0,9}$/),
	v.toNumber(),
	v.maxValue(4_294_967_295)
);

/** The id as a number, or null when no track can have it. */
export function parseTrackId(value: string | null): number | null {
	const result = v.safeParse(TrackId, value);
	return result.success ? result.output : null;
}

export function toSearchParams(page: number, filters: Filters): URLSearchParams {
	const params = new URLSearchParams({ page: String(page) });
	for (const [name, value] of Object.entries(filters)) {
		if (value !== '') params.set(name, String(value));
	}
	return params;
}
