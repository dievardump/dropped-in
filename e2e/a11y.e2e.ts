import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const open = (name: string) => (page: Page) => page.getByRole('button', { name }).click();

interface State {
	name: string;
	path: string;
	act?: (page: Page) => Promise<unknown>;
	intro?: boolean;
	mobileOnly?: boolean;
}

const STATES: State[] = [
	{ name: 'home', path: '/' },
	{ name: 'introduction', path: '/', intro: true },
	{ name: 'track', path: '/track/7' },
	{ name: 'track details', path: '/track/7', act: open('show track details'), mobileOnly: true },
	{ name: 'unplayable track', path: '/track/3' },
	{ name: 'stayed on', path: '/track/3', act: open('Stay here') },
	{ name: 'about', path: '/about/' },
	{ name: 'legals', path: '/legals/' },
	{ name: 'privacy policy', path: '/privacy-policy/' },
	{ name: 'unknown page', path: '/nowhere' },
	{ name: 'unknown track', path: '/track/9999' },
	{ name: 'menu', path: '/', act: open('Open Menu') },
	{
		name: 'filters',
		path: '/',
		act: async (page) => {
			await open('Filters')(page);
			await open('Blue Room Music')(page);
			await page.getByRole('searchbox').fill('song');
			await page.getByLabel('Posted after').fill('2030-01-01');
			await page.getByLabel('Posted after').blur();
			await expect(page.getByText('Enter a full date')).toBeVisible();
		}
	},
	{
		name: 'nothing found',
		path: '/',
		act: async (page) => {
			await page.getByRole('searchbox').fill('zzzzzz');
			await expect(page.locator('.summary')).toContainText('No track found');
		}
	},
	{
		name: 'loading error',
		path: '/',
		act: async (page) => {
			await page.context().setOffline(true);
			await page.getByRole('searchbox').fill('song');
			await expect(page.getByRole('alert')).toBeVisible();
		}
	}
];

async function visit(page: Page, path: string, intro = false): Promise<void> {
	if (!intro) await page.addInitScript(() => localStorage.setItem('intro-seen', '1'));
	// Colours in the middle of a transition are not the real ones.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(path);
}

for (const { name, path, act, intro, mobileOnly } of STATES) {
	for (const width of [null, 320]) {
		test(`axe finds nothing: ${name}${width ? `, ${width}px wide` : ''}`, async ({
			page,
			isMobile
		}) => {
			test.skip(!!mobileOnly && !isMobile && !width, 'always visible on a large screen');
			test.skip(!!width && isMobile, 'the desktop project already checks this width');
			if (width) await page.setViewportSize({ width, height: 640 });
			await visit(page, path, intro);
			await act?.(page);
			const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
			expect(
				result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])
			).toEqual([]);
			// These are off unless asked for: make sure they did run.
			const ran = [...result.passes, ...result.incomplete, ...result.inapplicable];
			expect(ran.map(({ id }) => id)).toEqual(
				expect.arrayContaining(['target-size', 'color-contrast-enhanced'])
			);
			const overflow = await page
				.locator('main')
				.evaluate((main) => main.scrollWidth - main.clientWidth);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	}
}

test('every page has its own title and one h1', async ({ page }) => {
	const titles = new Set<string>();
	const paths = [
		'/',
		'/track/7',
		'/track/6',
		'/about/',
		'/legals/',
		'/privacy-policy/',
		'/nowhere'
	];
	for (const path of paths) {
		await visit(page, path);
		await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
		titles.add(await page.title());
	}
	expect(titles.size).toBe(paths.length);
});

test('the keyboard reaches the player before the list, and can skip to the list', async ({
	page
}) => {
	await visit(page, '/');
	const order = [
		page.getByRole('link', { name: 'Skip to content' }),
		page.getByRole('link', { name: 'Skip to the list of tracks' }),
		page.locator('.site-title'),
		page.getByRole('button', { name: 'Open Menu' }),
		page.getByRole('link', { name: 'Play Artist 40' })
	];
	for (const element of order) {
		await page.keyboard.press('Tab');
		await expect(element).toBeFocused();
		await expect(element).toBeInViewport();
	}
	await page.goto('/');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(page.locator('#tracks')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.locator('a.previous')).toBeFocused();
});

test('opening a track moves the focus to its title', async ({ page }) => {
	await visit(page, '/');
	await page.locator('.track').nth(5).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/track/5');
	await expect(page).toHaveTitle('Artist 05 - Invented Song 5 - drOpped-iN');
	await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('the next track starting by itself does not move the focus', async ({ page }) => {
	await visit(page, '/track/3');
	const search = page.getByRole('searchbox');
	await search.focus();
	await expect(page).toHaveURL('/track/4', { timeout: 10_000 });
	await expect(search).toBeFocused();
});

test('the menu keeps the focus, then gives it back', async ({ page }) => {
	await visit(page, '/');
	const opener = page.getByRole('button', { name: 'Open Menu' });
	const menu = page.getByRole('dialog', { name: 'Menu' });
	await opener.focus();
	await page.keyboard.press('Enter');
	await expect(menu.getByRole('button', { name: 'Close Menu' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
	await expect(opener).toBeFocused();
	await page.keyboard.press('Enter');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/about/');
	await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeFocused();
});

test('closed details are out of reach on mobile', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'always visible on a large screen');
	await visit(page, '/track/7');
	const link = page.locator('.track-infos a').first();
	await expect(link).toBeHidden();
	await open('show track details')(page);
	await expect(link).toBeVisible();
});

test('text twice as large stays complete', async ({ page }) => {
	await visit(page, '/');
	await page.addStyleTag({ content: 'html { font-size: 125% !important; }' });
	await open('Filters')(page);
	const cut = await page
		.locator('main :is(a, button, label, select, .track__title, .summary)')
		.evaluateAll((all) =>
			all
				.filter((node) => node.checkVisibility() && getComputedStyle(node).display !== 'inline')
				.filter(
					({ scrollWidth, clientWidth, scrollHeight, clientHeight }) =>
						scrollWidth > clientWidth + 1 || scrollHeight > clientHeight + 2
				)
				.map(({ className, textContent }) => `${className} ${textContent.trim()}`)
		);
	expect(cut).toEqual([]);
});
