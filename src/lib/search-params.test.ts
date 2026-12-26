import { describe, expect, it } from 'vitest';
import {
	DEFAULT_FILTERS,
	MAX_SEARCH_LENGTH,
	parseSearchParams,
	parseTrackId,
	toSearchParams
} from './search-params.ts';

const parse = (query: string) => parseSearchParams(new URLSearchParams(query));

describe('parseSearchParams', () => {
	it.each([
		['no parameter', '', {}],
		['empty values', 'date_after=&date_before=&order=&order_type=&facebook_page=&search_text=', {}],
		['a page', 'page=3', { page: 3 }],
		['page zero', 'page=0', {}],
		['a negative page', 'page=-2', {}],
		['a page that is not a number', 'page=abc', {}],
		['a fractional page', 'page=1.5', {}],
		['a huge page', 'page=99999999999999999999', {}],
		['ascending order', 'order_type=asc', { order_type: 'asc' }],
		['an unknown direction', 'order_type=;DROP', {}],
		['count order', 'order=count', { order: 'count' }],
		['an unknown order, as the old API did', 'order=foo', { order: 'count' }],
		['a leap day', 'date_after=2016-02-29', { date_after: '2016-02-29' }],
		['an unknown parameter', 'debug=1', {}]
	])('accepts %s', (_, query, expected) => {
		expect(parse(query)).toEqual({
			success: true,
			query: { page: 1, ...DEFAULT_FILTERS, ...expected }
		});
	});

	it.each([
		['date_after=yesterday', ['date_after']],
		['date_before=2017-02-31', ['date_before']],
		['date_before=2017-13-01', ['date_before']],
		["date_after=2017-01-01' OR 1=1", ['date_after']],
		[`search_text=${'a'.repeat(MAX_SEARCH_LENGTH + 1)}`, ['search_text']],
		['date_after=x&date_before=y', ['date_after', 'date_before']]
	])('refuses %s', (query, invalid) => {
		expect(parse(query)).toEqual({ success: false, invalid });
	});

	it('accepts the longest search', () => {
		expect(parse(`search_text=${'a'.repeat(MAX_SEARCH_LENGTH)}`).success).toBe(true);
	});
});

describe('parseTrackId', () => {
	it.each([
		['1', 1],
		['4294967295', 4_294_967_295],
		['4294967296', null],
		['0', null],
		['-1', null],
		['1.5', null],
		['7abc', null],
		['', null],
		[null, null]
	])('reads %j as %j', (value, expected) => {
		expect(parseTrackId(value)).toBe(expected);
	});
});

it('writes only the filters that are set, and reads them back', () => {
	const filters = { ...DEFAULT_FILTERS, search_text: 'a & b', order: 'count' as const };
	const params = toSearchParams(2, filters);
	expect(params.toString()).toBe('page=2&search_text=a+%26+b&order=count&order_type=desc');
	expect(parseSearchParams(params)).toEqual({ success: true, query: { page: 2, ...filters } });
});
