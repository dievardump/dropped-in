import { beforeEach, expect, it } from 'vitest';
import { autoplayWanted, rememberAutoplay } from './autoplay.ts';

// What browsers do when the visitor blocks site data: reading `localStorage` throws.
const blocked = (): Storage => {
	throw new DOMException('Access is denied', 'SecurityError');
};

beforeEach(() => localStorage.clear());

it('is on by default, then follows the last choice', () => {
	expect(autoplayWanted()).toBe(true);
	rememberAutoplay(false);
	expect(autoplayWanted()).toBe(false);
	rememberAutoplay(true);
	expect(autoplayWanted()).toBe(true);
});

it('stays on, and never fails, when storage is blocked', () => {
	expect(autoplayWanted(blocked)).toBe(true);
	expect(() => rememberAutoplay(false, blocked)).not.toThrow();
});
