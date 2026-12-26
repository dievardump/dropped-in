import { expect, test, type Page } from '@playwright/test';

const rows = (page: Page) => page.locator('.list__element');

test.beforeEach(({ page }) => {
	page.on('pageerror', (error) => {
		throw error;
	});
});

test('home shows the list and the introduction', async ({ page }) => {
	await page.goto('/');
	await expect(rows(page)).toHaveCount(20);
	await expect(page.locator('.list header')).toContainText('45 tracks');
	await expect(rows(page).first()).toContainText('Artist 40 - Invented Song 40');
	await expect(rows(page).first()).toContainText('posted 2 times');
	await expect(page.locator('.page-about')).toContainText('2017-07-01 08:30:05');
});

test('scrolling loads everything, once', async ({ page }) => {
	await page.goto('/');
	await expect(async () => {
		await page.locator('.list__elements').evaluate((list) => list.scrollTo(0, list.scrollHeight));
		await expect(rows(page)).toHaveCount(45, { timeout: 500 });
	}).toPass();
	const links = await rows(page)
		.locator('a')
		.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
	expect(new Set(links).size).toBe(45);
	await expect(page.getByRole('button', { name: 'next', exact: true })).toBeHidden();
});

test('a track opens from the list, previous and next follow it', async ({ page }) => {
	await page.goto('/');
	await rows(page).nth(5).locator('a').click();
	await expect(page).toHaveURL('/track/5');
	await expect(page.locator('.track[data-active]')).toContainText('Artist 05');
	await page.locator('a.next').click();
	await expect(page).toHaveURL('/track/6');
	await page.locator('a.previous').click();
	await expect(page).toHaveURL('/track/5');
	await page.goBack();
	await expect(page).toHaveURL('/track/6');
});

test('a track opened directly works', async ({ page, isMobile }) => {
	await page.goto('/track/40');
	if (isMobile) await page.getByRole('button', { name: 'show track details' }).click();
	const details = page.locator('.track-infos');
	await expect(details.locator('header')).toHaveText(/Posted\s+2\s+times/);
	await expect(details.locator('li').first()).toContainText('Jul 01 2017 08:30:05');
	await expect(details.locator('pre').first()).toHaveText('closing set\nsecond line');
	await expect(details.getByRole('link', { name: 'Red Room Music' }).first()).toHaveAttribute(
		'href',
		'http://facebook.com/100000000000001'
	);
});

test('details open and close on mobile', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'always visible on a large screen');
	await page.goto('/track/1');
	await page.getByRole('button', { name: 'show track details' }).click();
	await expect(page.locator('.section-list')).toHaveCSS('max-height', '42px');
	await page.getByRole('button', { name: 'back to list' }).click();
	await expect(page.locator('.track-infos')).toHaveCSS('max-height', '0px');
});

test('a DailyMotion track is skipped', async ({ page }) => {
	await page.goto('/track/3');
	await expect(page).toHaveURL('/track/4');
});

test('leaving a DailyMotion track cancels the skip', async ({ page }) => {
	await page.goto('/track/3');
	await page.locator('.site-title').click();
	await expect(page).toHaveURL('/');
	await page.waitForTimeout(1500);
	await expect(page).toHaveURL('/');
});

test('filters apply together, and survive a visit to another page', async ({ page }) => {
	await page.goto('/');
	await page.locator('.list__open-filters').click();
	await expect(page.locator('.filters-wrapper')).toHaveClass(/visible/);
	const validate = page.getByRole('button', { name: 'Validate' });
	await expect(validate).toBeHidden();
	await expect(page.locator('[name=date_after]')).toHaveValue('2016-01-02');
	await expect(page.locator('[name=date_before]')).toHaveValue('2017-07-01');

	await page.locator('[name=facebook_page]').selectOption('blue-room');
	await page.locator('[name=search_text]').fill('midnight');
	await page.getByText('ascending', { exact: true }).click();
	await validate.click();

	await expect(page.locator('.list header')).toContainText('3 tracks');
	await expect(rows(page).first()).toContainText('Artist 45');
	await expect(page.locator('.filters-wrapper')).not.toHaveClass(/visible/);

	await page.locator('header .menu__toggler').click();
	await page.getByRole('link', { name: 'About' }).click();
	await expect(page).toHaveURL('/about/');
	await page.locator('.site-title').click();
	await expect(page.locator('.list header')).toContainText('3 tracks');
	await expect(page.locator('[name=search_text]')).toHaveValue('midnight');
});

test('the menu leads to every page', async ({ page }) => {
	await page.goto('/');
	for (const [name, url, text] of [
		['About', '/about/', 'lists tracks that have been identified'],
		['Legals', '/legals/', 'Jane Example'],
		['Privacy Policy', '/privacy-policy/', 'owner [at] example.org'],
		['Home', '/', '45 tracks']
	] as const) {
		await page.locator('header .menu__toggler').click();
		await expect(page.locator('.menu')).toHaveClass(/opened/);
		await page.locator('.menu').getByRole('link', { name }).click();
		await expect(page).toHaveURL(url);
		await expect(page.locator('main')).toContainText(text);
		await expect(page.locator('.menu')).not.toHaveClass(/opened/);
	}
});

test('no phone number on the legal page', async ({ page }) => {
	await page.goto('/legals/');
	await expect(page.locator('main')).toContainText('Contact Information');
	await expect(page.locator('main')).not.toContainText(/telephone|\+\d{6}/i);
});

test('an unknown track keeps the list', async ({ page }) => {
	await page.goto('/track/9999');
	await expect(page.locator('main')).toContainText('Unknown track');
	await expect(rows(page)).toHaveCount(20);
});

test('nothing is loaded from elsewhere before a track is played', async ({ page, baseURL }) => {
	const foreign: string[] = [];
	page.on('request', (request) => {
		if (!request.url().startsWith(baseURL ?? '') && !request.url().startsWith('data:'))
			foreign.push(request.url());
	});
	await page.goto('/');
	await expect(rows(page)).toHaveCount(20);
	expect(foreign).toEqual([]);
	expect(await page.context().cookies()).toEqual([]);
});
