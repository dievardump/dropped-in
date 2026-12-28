import { expect, test, type Page } from '@playwright/test';
import { SKIP_DELAY } from '../src/lib/players/script.ts';

const rows = (page: Page) => page.locator('.list__element');
const openFilters = (page: Page) => page.getByRole('button', { name: 'Filters' }).click();

test.beforeEach(async ({ page }, testInfo) => {
	page.on('pageerror', (error) => {
		throw error;
	});
	// A modal covers the page on the first visit: only the tests about it see it.
	if (!testInfo.tags.includes('@intro')) {
		await page.addInitScript(() => localStorage.setItem('intro-seen', '1'));
	}
});

test('home shows the list with its first track selected', async ({ page, isMobile }) => {
	await page.goto('/');
	await expect(rows(page)).toHaveCount(20);
	await expect(page.locator('.summary')).toContainText('45 tracks');
	await expect(rows(page).first()).toContainText('Artist 40 - Invented Song 40');
	await expect(rows(page).first()).toContainText('posted 2 times');
	await expect(page.locator('.track[data-active]')).toContainText('Artist 40');
	await expect(page.locator('a.next')).toHaveAttribute('href', '/track/1');
	if (isMobile) await page.getByRole('button', { name: 'show track details' }).click();
	await expect(page.locator('.track-infos pre').first()).toHaveText('closing set\nsecond line');
});

test('play on home opens the first track', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Play Artist 40' }).click();
	await expect(page).toHaveURL('/track/40');
	await expect(page.locator('.track[data-active]')).toContainText('Artist 40');
});

test('the introduction shows until it is closed, once', { tag: '@intro' }, async ({ page }) => {
	const intro = page.getByRole('dialog');
	await page.goto('/');
	await expect(intro).toContainText('45 tracks');
	await expect(intro).toContainText('until 2017');
	await page.reload();
	await expect(intro).toBeVisible();
	await intro.getByRole('button', { name: 'Got it' }).click();
	await expect(intro).toBeHidden();
	await page.reload();
	await expect(rows(page)).toHaveCount(20);
	await expect(intro).toBeHidden();
	expect(await page.context().cookies()).toEqual([]);
});

test('Escape closes the introduction for good', { tag: '@intro' }, async ({ page }) => {
	const intro = page.getByRole('dialog');
	await page.goto('/track/7');
	await expect(intro).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(intro).toBeHidden();
	await page.goto('/');
	await expect(rows(page)).toHaveCount(20);
	await expect(intro).toBeHidden();
});

test('the introduction leads to About for good', { tag: '@intro' }, async ({ page }) => {
	const intro = page.getByRole('dialog');
	await page.goto('/');
	await intro.getByRole('link', { name: /About/ }).click();
	await expect(page).toHaveURL('/about/');
	await expect(intro).toBeHidden();
	await page.locator('.site-title').click();
	await expect(rows(page)).toHaveCount(20);
	await expect(intro).toBeHidden();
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
	await expect(page.getByRole('button', { name: 'load more tracks' })).toBeHidden();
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
	await expect(details.getByRole('heading')).toHaveText(/Posted\s+2\s+times/);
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
	await expect(page.locator('.section-list')).toHaveCSS('max-height', '54px');
	await page.getByRole('button', { name: 'back to list' }).click();
	await expect(page.locator('.track-infos')).toBeHidden();
});

test('an unplayable track says so, then the next one starts', async ({ page }) => {
	await page.goto('/track/3');
	await expect(page.locator('.notice')).toContainText("can't be played. Starting the next one");
	await expect(page).toHaveURL('/track/4', { timeout: SKIP_DELAY + 3000 });
	await expect(page.locator('.notice')).toBeEmpty();
});

test('an unplayable track can be stayed on', async ({ page }) => {
	await page.goto('/track/3');
	await page.getByRole('button', { name: 'Stay here' }).click();
	const next = page.getByRole('link', { name: 'Play the next track' });
	await expect(next).toBeFocused();
	await page.waitForTimeout(SKIP_DELAY + 500);
	await expect(page).toHaveURL('/track/3');
	await next.click();
	await expect(page).toHaveURL('/track/4');
	await expect(page.locator('h1')).toBeFocused();
});

test('without autoplay nothing is skipped, and the choice is kept', async ({ page }) => {
	const autoplay = page.getByRole('switch', { name: 'Autoplay' });
	await page.goto('/');
	await expect(autoplay).toBeChecked();
	await autoplay.uncheck();
	await page.goto('/track/3');
	await expect(autoplay).not.toBeChecked();
	await expect(page.locator('.notice')).toContainText("This track can't be played.");
	await page.waitForTimeout(SKIP_DELAY + 500);
	await expect(page).toHaveURL('/track/3');
});

test('filters stay closed until asked for, and say how many are active', async ({ page }) => {
	const toggle = page.getByRole('button', { name: 'Filters' });
	const chip = page.getByRole('button', { name: 'Blue Room Music' });
	await page.goto('/');
	await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	await expect(chip).toBeHidden();
	await toggle.click();
	await chip.click();
	await toggle.click();
	await expect(chip).toBeHidden();
	await expect(toggle).toHaveAccessibleName('Filters 1 active');
});

test('an invalid date is explained and not applied', async ({ page }) => {
	await page.goto('/');
	await openFilters(page);
	const date = page.getByLabel('Posted after');
	await date.fill('2030-01-01');
	await date.blur();
	await expect(date).toHaveAttribute('aria-invalid', 'true');
	await expect(date).toHaveAccessibleDescription(/Enter a full date, from 201\d-/);
	await expect(date).toHaveValue('2030-01-01');
	await expect(page.locator('.summary')).toContainText('45 tracks');
	await page.getByRole('button', { name: 'Clear', exact: true }).click();
	await expect(date).toHaveValue('');
	await expect(date).toHaveAttribute('aria-invalid', 'false');
});

test('leaving a DailyMotion track cancels the skip', async ({ page }) => {
	await page.goto('/track/3');
	await page.locator('.site-title').click();
	await expect(page).toHaveURL('/');
	await page.waitForTimeout(SKIP_DELAY + 500);
	await expect(page).toHaveURL('/');
});

test('filters apply at once, together, and survive a visit to another page', async ({ page }) => {
	const count = page.locator('.summary');
	const search = page.getByRole('searchbox', { name: 'Search tracks or posts' });
	await page.goto('/');
	await openFilters(page);
	await expect(page.getByRole('button', { name: 'Clear', exact: true })).toBeHidden();

	await page.getByRole('button', { name: 'Blue Room Music' }).click();
	await expect(count).not.toContainText('45 tracks');
	await search.fill('midnight');
	await expect(count).toContainText('3 tracks');
	await expect(rows(page).first()).toContainText('Artist 09');
	await page.getByRole('combobox', { name: 'Sort by' }).selectOption('date:asc');
	await expect(rows(page).first()).toContainText('Artist 45');
	// Home follows the list, posts included.
	await expect(page.getByRole('link', { name: 'Play Artist 45' })).toBeVisible();
	await expect(page.locator('.track-infos pre')).toHaveText('heard in the morning, number 45');

	await page.getByRole('button', { name: 'Open Menu' }).click();
	await page.getByRole('link', { name: 'About' }).click();
	await expect(page).toHaveURL('/about/');
	await page.locator('.site-title').click();
	await expect(count).toContainText('3 tracks');
	await expect(search).toHaveValue('midnight');

	await page.getByRole('button', { name: 'Clear', exact: true }).click();
	await expect(count).toContainText('45 tracks');
	await expect(search).toHaveValue('');
});

test('dates filter the list', async ({ page }) => {
	const count = page.locator('.summary');
	await page.goto('/');
	await openFilters(page);
	await page.locator('[name=date_after]').fill('2017-06-29');
	// Tracks 1, 2 and 40
	await expect(count).toContainText('3 tracks');
	await page.locator('[name=date_before]').fill('2017-07-01');
	await expect(count).toContainText('2 tracks');
});

test('a search typed just before another filter is not lost', async ({ page }) => {
	const search = page.getByRole('searchbox', { name: 'Search tracks or posts' });
	await page.goto('/');
	await openFilters(page);
	await search.fill('midnight');
	await page.getByRole('button', { name: 'Blue Room Music' }).click();
	await expect(page.locator('.summary')).toContainText('3 tracks');
	await expect(search).toHaveValue('midnight');
});

test('a filter that finds nothing says so', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('searchbox', { name: 'Search tracks or posts' }).fill('zzzzzz');
	await expect(page.locator('.list')).toContainText('No track found');
	await expect(rows(page)).toHaveCount(0);
});

test('a filter does not stop the track being played', async ({ page }) => {
	await page.goto('/track/7');
	await openFilters(page);
	await page.getByRole('button', { name: 'Blue Room Music' }).click();
	await expect(page.locator('.summary')).not.toContainText('45 tracks');
	await expect(page).toHaveURL('/track/7');
});

test('the menu leads to every page', async ({ page }) => {
	await page.goto('/');
	for (const [name, url, text] of [
		['About', '/about/', 'lists tracks that have been identified'],
		['Legals', '/legals/', 'Jane Example'],
		['Privacy Policy', '/privacy-policy/', 'owner [at] example.org'],
		['Home', '/', '45 tracks']
	] as const) {
		await page.getByRole('button', { name: 'Open Menu' }).click();
		await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
		await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name }).click();
		await expect(page).toHaveURL(url);
		await expect(page.locator('main')).toContainText(text);
		await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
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
