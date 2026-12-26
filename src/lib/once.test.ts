import { expect, it } from 'vitest';
import { once } from './once.ts';

it('loads a single time, even for simultaneous calls', async () => {
	let calls = 0;
	const load = once(() => Promise.resolve(++calls));
	expect(await Promise.all([load(), load()])).toEqual([1, 1]);
	expect(await load()).toBe(1);
});

it('tries again after a failure', async () => {
	let calls = 0;
	const load = once(() => {
		calls++;
		return calls === 1 ? Promise.reject(new Error('database is starting')) : Promise.resolve(calls);
	});
	await expect(load()).rejects.toThrow('database is starting');
	expect(await load()).toBe(2);
});
