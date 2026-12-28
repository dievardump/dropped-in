import { expect, it } from 'vitest';
import { Ui } from './ui.svelte.ts';

it.each([
	['details', 'toggleDetails'],
	['filters', 'toggleFilters']
] as const)('opens and closes %s alone', (panel, toggle) => {
	const ui = new Ui();
	const closed = { details: false, filters: false, autoplay: true };
	const state = () => ({ details: ui.details, filters: ui.filters, autoplay: ui.autoplay });

	expect(state()).toEqual(closed);
	ui[toggle]();
	expect(state()).toEqual({ ...closed, [panel]: true });
	ui[toggle]();
	expect(state()).toEqual(closed);
});
