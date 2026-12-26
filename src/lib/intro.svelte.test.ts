import { beforeEach, expect, it } from 'vitest';
import { introSeen, rememberIntro } from './intro.ts';

// What browsers do when the visitor blocks site data: reading `localStorage` throws.
const blocked = (): Storage => {
	throw new DOMException('Access is denied', 'SecurityError');
};

beforeEach(() => localStorage.clear());

it('is new on the first visit, then stays seen', () => {
	expect(introSeen()).toBe(false);
	rememberIntro();
	expect(introSeen()).toBe(true);
	rememberIntro();
	expect(introSeen()).toBe(true);
});

it('never shows, and never fails, when storage is blocked', () => {
	expect(introSeen(blocked)).toBe(true);
	expect(() => rememberIntro(blocked)).not.toThrow();
});
