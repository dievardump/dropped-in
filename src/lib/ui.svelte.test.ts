import { expect, it } from 'vitest';
import { Ui } from './ui.svelte.ts';

it.each([
	['menu', 'toggleMenu'],
	['details', 'toggleDetails']
] as const)('opens and closes %s alone', (panel, toggle) => {
	const ui = new Ui();
	const closed = { menu: false, details: false };
	const state = () => ({ menu: ui.menu, details: ui.details });

	expect(state()).toEqual(closed);
	ui[toggle]();
	expect(state()).toEqual({ ...closed, [panel]: true });
	ui[toggle]();
	expect(state()).toEqual(closed);
});
