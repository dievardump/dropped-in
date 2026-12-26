import { expect, test } from '@playwright/test';

test.skip(({ isMobile }) => isMobile, 'same answers on every device');

test('search keeps the format of the old API', async ({ request }) => {
	const response = await request.get('/api/search?page=3');
	expect(response.headers()['content-type']).toContain('application/json');
	expect(await response.json()).toMatchObject({
		success: true,
		data: { total: 45, perPage: 20, lastPage: 3, page: 3, data: [{ id: 41 }, {}, {}, {}, {}] }
	});
});

test('search refuses an impossible date', async ({ request }) => {
	const response = await request.get('/api/search?date_after=2017-02-31');
	expect(response.status()).toBe(400);
	expect(await response.json()).toEqual({
		success: false,
		data: 'Invalid parameters: date_after'
	});
});

test('config describes the archive', async ({ request }) => {
	expect(await (await request.get('/api/config')).json()).toMatchObject({
		success: true,
		data: { stats: { posts_count: 50, tracks_count: 45 } }
	});
});

test('track gives the posts, and a real 404 when unknown', async ({ request }) => {
	const known = (await (await request.get('/api/track?track_id=40')).json()) as {
		data: { posts: unknown[] };
	};
	expect(known).toMatchObject({ success: true, data: { id: 40, full: true } });
	expect(known.data.posts).toHaveLength(2);
	expect(JSON.stringify(known)).not.toContain('fb_user');

	for (const query of ['?track_id=9999', '?track_id=abc', '']) {
		const response = await request.get(`/api/track${query}`);
		expect(response.status()).toBe(404);
		expect(await response.json()).toEqual({ success: false, data: 'Unknown track id' });
	}
});

test('pages are rendered by the server', async ({ request }) => {
	const home = await (await request.get('/')).text();
	expect(home).toContain('Artist 40 - Invented Song 40');
	expect(home).toContain('closing set');
	expect(await (await request.get('/track/7')).text()).toContain('heard in the morning, number 7');
	expect((await request.get('/track/9999')).status()).toBe(404);
	expect((await request.get('/nowhere')).status()).toBe(404);
});

test('nothing public contains the Facebook id of a person', async ({ request }) => {
	for (const url of ['/api/track?track_id=7', '/track/7', '/track/7/__data.json']) {
		const response = await request.get(url);
		expect(response.ok()).toBe(true);
		const text = await response.text();
		expect(text).toContain('heard in the morning, number 7');
		expect(text).not.toContain('900000000000009');
	}
});
