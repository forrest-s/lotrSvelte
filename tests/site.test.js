import { expect, test } from '@playwright/test';

test('home page links to both sections', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome');

	await page.getByRole('link', { name: 'The Fellowship' }).click();
	await expect(page.locator('.fellowship-link')).toHaveCount(9);
	await page.getByRole('link', { name: 'Gimli' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gimli');
});

test('characters can be filtered by letter and race', async ({ page }) => {
	await page.goto('/characters');
	const links = page.locator('.character-link');
	await expect(links).toHaveCount(10);

	await page.getByRole('button', { name: 'G', exact: true }).click();
	await expect(links).toHaveText(['Gandalf', 'Gimli', 'Galadriel']);

	await page.getByLabel('Elf').check();
	await page.getByRole('button', { name: 'Filter', exact: true }).click();
	await expect(links).toHaveText(['Legolas', 'Galadriel']);

	await page.getByRole('button', { name: 'Reset Filters' }).click();
	await expect(links).toHaveCount(10);
	await expect(page.getByLabel('Elf')).not.toBeChecked();
});

test('character page shows details and toggles quotes', async ({ page }) => {
	await page.goto('/characters/galadriel');
	await expect(page.getByText('Lothlórien')).toBeVisible();
	await expect(page.getByText('First test line')).toBeHidden();

	await page.getByRole('button', { name: 'Show Quotes' }).click();
	await expect(page.getByText('First test line')).toBeVisible();
	await expect(page.getByText('Test Film')).toHaveCount(2);

	// Moving to another character must not carry over the previous one's state.
	await page.getByRole('link', { name: 'Gimli' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gimli');
	await expect(page.getByRole('button', { name: /Quotes/ })).toHaveCount(0);
});

test('character details are in the prerendered HTML', async ({ request }) => {
	const html = await (await request.get('/characters/galadriel')).text();
	expect(html).toContain('Celeborn');
});

for (const [width, height] of [
	[320, 640],
	[390, 844],
	[768, 1024]
]) {
	test(`layout fits a ${width}px wide screen`, async ({ page }) => {
		await page.setViewportSize({ width, height });

		for (const path of ['/', '/fellowship/5cd99d4bde30eff6ebccfd23', '/characters/galadriel']) {
			await page.goto(path);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			);
			expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
		}

		await expect(page.getByRole('heading', { name: 'Galadriel' })).toBeInViewport();
		await page.getByRole('button', { name: 'Show Quotes' }).click();
		await expect(page.getByText('First test line')).toBeVisible();

		const filters = await page.locator('.all-characters > header').boundingBox();
		const list = await page.locator('.character-links').boundingBox();
		expect(list.y).toBeGreaterThanOrEqual(filters.y + filters.height);
	});
}
