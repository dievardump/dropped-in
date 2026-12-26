import { describe, expect, it } from 'vitest';
import { datePart, formatPostDate, obfuscateEmail } from './format.ts';

describe('formatPostDate', () => {
	it.each([
		['2017-08-09 12:27:16', 'Aug 09 2017 12:27:16'],
		['2010-01-13 00:00:00', 'Jan 13 2010 00:00:00'],
		['2016-12-31 23:59:59', 'Dec 31 2016 23:59:59']
	])('formats %s', (value, expected) => {
		expect(formatPostDate(value)).toBe(expected);
	});

	it.each(['', 'yesterday', '2017-13-01 00:00:00', '2017-00-01 00:00:00', '2017-08-09'])(
		'leaves %j as it is',
		(value) => {
			expect(formatPostDate(value)).toBe(value);
		}
	);
});

it('keeps the day of a database date', () => {
	expect(datePart('2017-08-09 12:27:16')).toBe('2017-08-09');
});

it('hides the at sign of an address', () => {
	expect(obfuscateEmail('owner@example.org')).toBe('owner [at] example.org');
});
