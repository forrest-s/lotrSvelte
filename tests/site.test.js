import { expect, test } from '@playwright/test';

const frodo = '5cd99d4bde30eff6ebccfc15';

test('the library shows the Fellowship and every book', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Library of Middle-earth');
	await expect(page.locator('.fellowship .book')).toHaveCount(9);
	await expect(page.locator('.fellowship .book').first()).toHaveText('Frodo Baggins');
	await expect(page.locator('.shelves .book')).toHaveCount(12);
	await expect(page.getByRole('heading', { name: 'All 12 books' })).toBeVisible();
});

test('books can be found by name, letter and race', async ({ page }) => {
	await page.goto('/');
	const books = page.locator('.shelves .book');
	const search = page.getByRole('searchbox');

	await search.fill('eowyn');
	await expect(books).toHaveText(['Éowyn']);
	await expect(page.locator('.fellowship')).toHaveCount(0);

	await search.fill('nobody');
	await expect(page.getByText('No book matches')).toBeVisible();

	await page.getByRole('button', { name: 'Clear filters' }).click();
	await expect(books).toHaveCount(12);

	await page.getByRole('button', { name: 'G', exact: true }).click();
	await expect(books).toHaveText(['Galadriel', 'Gandalf', 'Gimli']);

	await page.getByRole('button', { name: 'Elf 1' }).click();
	await expect(books).toHaveText(['Galadriel']);
	await expect(page.getByRole('heading', { name: '1 book found' })).toBeVisible();

	await page.getByRole('button', { name: 'View as list' }).click();
	await page.getByRole('link', { name: 'Galadriel' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Galadriel');

	// The filters are still there after coming back.
	await page.goBack();
	await expect(page.getByRole('heading', { name: '1 book found' })).toBeVisible();
});

test('filters with nothing left to find are switched off', async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
	const race = (name) => page.getByRole('button', { name });
	const letters = page.getByRole('group', { name: 'Filter by first letter' });
	const lit = async () =>
		(await letters.locator('button:enabled').allTextContents()).join('').replace(/\s/g, '');

	await expect(race(/^Hobbit 4$/)).toBeEnabled();
	await expect(race(/^Ent 0$/)).toBeDisabled();
	const places = () =>
		page.locator('.races button').evaluateAll((all) =>
			all.map((button) => {
				const { x, y, width } = button.getBoundingClientRect();
				return [x, y, width].map(Math.round);
			})
		);
	const before = await places();

	await page.getByRole('searchbox').fill('fro');
	await expect(race(/^Hobbit 1$/)).toBeEnabled();
	await expect(race(/^Human 0$/)).toBeDisabled();
	expect(await lit()).toBe('F');
	expect(await places()).toEqual(before);

	// Choosing a race narrows the letters, but not the other races.
	await page.getByRole('searchbox').fill('');
	await race(/^Dwarf 1$/).click();
	expect(await lit()).toBe('G');
	await expect(race(/^Elf 2$/)).toBeEnabled();

	// A choice that no longer finds anything can still be undone.
	await page.getByRole('searchbox').fill('fro');
	await expect(race(/^Dwarf 0$/)).toBeEnabled();
	await race(/^Dwarf 0$/).click();
	await expect(race(/^Dwarf 0$/)).toBeDisabled();
	await expect(page.getByRole('heading', { name: '1 book found' })).toBeVisible();
});

test('the map in the window leads to the books of a homeland', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/', { waitUntil: 'networkidle' });
	const books = page.locator('.shelves .book');
	const map = page.getByRole('dialog');

	await page.getByRole('button', { name: 'Open the map' }).click();
	await expect(map.getByRole('listitem')).toHaveCount(4);
	await map.locator('.place', { hasText: 'The Shire' }).click();
	await expect(map).toBeHidden();
	await expect(books).toHaveText(['Frodo Baggins', 'Peregrin Took', 'Samwise Gamgee']);
	await page.getByRole('button', { name: 'Stop showing only The Shire' }).click();
	await expect(books).toHaveCount(12);

	// Moving the map with the mouse does not choose the homeland under it.
	await page.getByRole('button', { name: 'Open the map' }).click();
	await map.getByRole('button', { name: 'Look closer' }).click();
	await expect
		.poll(() => map.locator('.sheet').evaluate((sheet) => sheet.getAnimations().length))
		.toBe(0);
	const marker = await map.locator('.place', { hasText: 'Lothlórien' }).boundingBox();
	await page.mouse.move(marker.x + 20, marker.y + 20);
	await page.mouse.down();
	await page.mouse.move(marker.x - 60, marker.y + 20, { steps: 5 });
	await page.mouse.up();
	await expect(map).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(map).toBeHidden();

	await page.getByRole('searchbox').fill('the shire');
	await expect(books).toHaveCount(3);
});

test('homelands can be picked from the list on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'Open the map' }).click();
	await page.getByRole('button', { name: 'Lothlórien, 1 book' }).click();
	await expect(page.locator('.shelves .book')).toHaveText(['Galadriel']);
	await expect(page.locator('.shelves .book')).toBeInViewport();

	// The caption in a book leads to the same shelf.
	await page.locator('.shelves .book').click();
	await page.getByRole('link', { name: 'Lothlórien' }).click();
	await expect(page.getByRole('heading', { name: '1 book found' })).toBeVisible();
});

test('on a touch screen, a marker is named before it is picked', async ({ browser }) => {
	const context = await browser.newContext({
		viewport: { width: 390, height: 844 },
		hasTouch: true,
		isMobile: true,
		reducedMotion: 'reduce'
	});
	const page = await context.newPage();
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'Open the map' }).tap();
	const map = page.getByRole('dialog');
	await map.getByRole('button', { name: 'Look closer' }).tap();

	const marker = map.locator('.place', { hasText: 'Lothlórien' });
	const label = marker.locator('span');
	await expect(label).toBeHidden();
	await marker.locator('svg').tap();
	await expect(label).toBeVisible();
	await expect(label).toHaveText('Lothlórien, 1 book');
	await expect(map).toBeVisible();

	await marker.locator('svg').tap();
	await expect(map).toBeHidden();
	await expect(page.getByRole('link', { name: 'Galadriel' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Gimli' })).toHaveCount(0);
	await context.close();
});

test('the parchment moves along with the magnified map', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'Open the map' }).click();
	const map = page.getByRole('dialog');
	const parchment = () =>
		map.locator('.sheet').evaluate((sheet) => {
			const { opacity, backgroundImage } = getComputedStyle(sheet, '::before');
			return { opacity, textured: backgroundImage.includes('url(') };
		});
	expect(await parchment()).toEqual({ opacity: '0', textured: true });
	await map.getByRole('button', { name: 'Look closer' }).click();
	expect(await parchment()).toEqual({ opacity: '1', textured: true });
});

test('each race has its own border, frame and lettering', async ({ page }) => {
	const designs = [];
	for (const name of ['Boromir', 'Frodo Baggins', 'Gandalf', 'Gimli', 'Legolas', 'Zimrahin']) {
		await page.goto('/');
		await page.getByRole('link', { name, exact: true }).first().click();
		await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
		designs.push(
			await page.locator('.facts').evaluate((facts) => {
				const initial = getComputedStyle(facts.querySelector('.initial'));
				return [
					getComputedStyle(facts, '::before').backgroundImage,
					initial.backgroundImage,
					initial.fontFamily
				];
			})
		);
	}
	for (const part of [0, 1, 2]) {
		const values = designs.map((design) => design[part]);
		expect(values).not.toContain('none');
		expect(new Set(values).size).toBe(designs.length);
	}
});

test('an open book shows facts, homeland and quotes', async ({ page }) => {
	await page.goto('/characters/galadriel');
	await expect(page.getByText('Before FA 1')).toBeVisible();
	await expect(page.getByText('Lothlórien').first()).toBeVisible();
	await expect(page.locator('.map img')).toBeVisible();

	// The shelf below is already scrolled sideways to the open book.
	await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
	const current = page.locator('nav [aria-current="page"]');
	await expect(current).toHaveText('Galadriel');
	await expect(current).toBeInViewport();
	await page.getByRole('navigation').getByRole('link', { name: 'Gimli' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Gimli');
	await expect(page.locator('nav [aria-current="page"]')).toHaveText('Gimli');
});

const lines = (page) => page.locator('main > .spread .text li');

/** The lines that can be seen on the open pages. */
const inView = (page) =>
	lines(page).evaluateAll((items) => {
		const view = items[0].closest('.window').getBoundingClientRect();
		return items
			.filter((item) =>
				[...item.getClientRects()].some(({ left, right }) => left < view.right && right > view.left)
			)
			.map((item) => item.textContent);
	});

for (const [width, height] of [
	[1280, 900],
	[390, 844]
]) {
	test(`quotes are read by turning pages at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await page.goto('/characters/galadriel');
		const status = page.locator('main > .spread .quotes [aria-live]');
		await expect(lines(page).first()).toBeHidden();
		const size = await page.locator('main').boundingBox();

		await page.getByRole('link', { name: 'Test Film' }).click();
		await expect(lines(page).first()).toBeVisible();
		await expect(status).toContainText('Page 1 of');
		if (width > 860) {
			expect((await page.locator('main').boundingBox()).height).toBeCloseTo(size.height, 0);
		}

		// Every line turns up once the whole chapter has been read, and none is cut off.
		const seen = new Set(await inView(page));
		const next = page.getByRole('button', { name: 'Next' });
		while (await next.isVisible()) {
			const before = await status.textContent();
			await next.click();
			await expect(status).not.toHaveText(before);
			for (const line of await inView(page)) seen.add(line);
		}
		expect([...seen]).toEqual(await lines(page).allTextContents());

		// The other films are linked in order, whichever one is open.
		const links = page.locator('main > .spread .film a');
		await expect(links).toHaveText(['Test Film', 'Second Film']);
		await links.first().click();
		await expect(status).toContainText('Page 1 of');
		await expect(links).toHaveText(['Second Film', 'Third Film']);
		await links.last().click();
		await expect(page.locator('main [inert]')).toHaveCount(0);

		await expect(status).not.toContainText('Page 1 of');
		const last = await status.textContent();
		await page.keyboard.press('ArrowLeft');
		await expect(status).not.toHaveText(last);

		// One step back closes the quotes, however many pages were turned.
		await page.goBack();
		await expect(page.getByRole('link', { name: 'Test Film' })).toBeVisible();
		await expect(page).toHaveURL('/characters/galadriel');

		// A second film opens at its own chapter.
		await page.getByRole('link', { name: 'Second Film' }).click();
		await expect.poll(() => inView(page)).toContain('A line from the second film');
		await page.getByRole('button', { name: 'Contents' }).click();
		await expect(page.getByRole('link', { name: 'Second Film' })).toBeFocused();
	});
}

test('the map opens over both pages, between the contents and the quotes', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/characters/galadriel');
	const small = page.getByRole('button', { name: 'Open the large map' });
	const large = page.locator('main > .spread .atlas');
	const book = await page.locator('main').boundingBox();

	await small.click();
	await expect(large).toBeVisible();
	const land = await large.locator('.land').boundingBox();
	expect(land.width).toBeGreaterThan(book.width * 0.9);
	expect(land.height).toBeGreaterThan(book.height * 0.9);
	expect((await page.locator('main').boundingBox()).height).toBeCloseTo(book.height, 0);
	await expect(large.getByText('Lothlórien')).toBeVisible();

	// All of Middle-earth is in view, with the marker on the homeland and not the middle.
	const sheet = await large.locator('.sheet').boundingBox();
	expect(sheet.width / sheet.height).toBeCloseTo(4 / 3, 1);
	expect(sheet.y).toBeGreaterThanOrEqual(land.y - 1);
	expect(sheet.y + sheet.height).toBeLessThanOrEqual(land.y + land.height + 1);
	const marker = await large.locator('.star').boundingBox();
	expect((marker.x + marker.width / 2 - sheet.x) / sheet.width).toBeCloseTo(0.52, 2);
	expect((marker.y + marker.height / 2 - sheet.y) / sheet.height).toBeCloseTo(0.416, 2);

	// On to the quotes, back to the map, and back to the contents.
	await large.getByRole('button', { name: 'Next' }).click();
	await expect(lines(page).first()).toBeVisible();
	await page.getByRole('button', { name: 'Previous' }).click();
	await expect(large).toBeVisible();
	await large.getByRole('button', { name: 'Contents' }).click();
	await expect(large).toBeHidden();
	await expect(small).toBeFocused();
	await expect(page.locator('main [inert]')).toHaveCount(0);
});

for (const width of [1280, 390]) {
	test(`the map can be magnified and moved around at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/characters/galadriel');
		await page.getByRole('button', { name: 'Open the large map' }).click();
		const atlas = page.locator('main > .spread .atlas');
		const land = atlas.locator('.land');
		const scrolled = () => land.evaluate((element) => element.scrollLeft);

		// Holds the zoom halfway to see that the map is between its two sizes.
		const sheet = atlas.locator('.sheet');
		const widthNow = () => sheet.evaluate((element) => element.getBoundingClientRect().width);
		const press = (name) =>
			atlas.getByRole('button', { name }).evaluate(async (button) => {
				const sheet = button.closest('.atlas').querySelector('.sheet');
				button.click();
				while (!sheet.getAnimations().length) await new Promise(requestAnimationFrame);
				for (const zoom of sheet.getAnimations({ subtree: true })) {
					zoom.pause();
					zoom.currentTime = 350;
				}
			});
		const finish = () =>
			sheet.evaluate((element) =>
				element.getAnimations({ subtree: true }).forEach((zoom) => zoom.finish())
			);
		await expect(sheet).toBeVisible();
		const whole = await widthNow();

		// Looking closer puts the homeland in the middle.
		await press('Look closer');
		expect(await widthNow()).toBeGreaterThan(whole * 1.2);
		expect(await widthNow()).toBeLessThan(1700);
		await finish();
		expect(await widthNow()).toBeCloseTo(2000, 0);
		const box = await land.boundingBox();
		const marker = await atlas.locator('.star').boundingBox();
		expect(marker.x + marker.width / 2).toBeCloseTo(box.x + box.width / 2, -1);
		expect(marker.y + marker.height / 2).toBeCloseTo(box.y + box.height / 2, -1);

		const start = await scrolled();
		await page.mouse.move(box.x + 200, box.y + 300);
		await page.mouse.down();
		await page.mouse.move(box.x + 100, box.y + 300, { steps: 5 });
		await page.mouse.up();
		expect(await scrolled()).toBeCloseTo(start + 100, -1);
		await page.keyboard.press('ArrowRight');
		expect(await scrolled()).toBeGreaterThan(start + 150);

		await press('Whole map');
		expect(await widthNow()).toBeGreaterThan(whole * 1.2);
		expect(await widthNow()).toBeLessThan(1700);
		await finish();
		expect(await widthNow()).toBeCloseTo(whole, 0);
		await expect(atlas.getByRole('button', { name: 'Look closer' })).toBeVisible();
		expect(await scrolled()).toBe(0);
	});
}

test('a book with a map but no quotes ends at the map', async ({ page }) => {
	// Keys only work once the page's script is running.
	await page.goto(`/characters/${frodo}`, { waitUntil: 'networkidle' });
	await page.keyboard.press('ArrowRight');
	const large = page.locator('main > .spread .atlas');
	await expect(large).toBeVisible();
	await expect(large.getByRole('button', { name: 'Next' })).toHaveCount(0);
	await page.keyboard.press('ArrowRight');
	await expect(large).toBeVisible();
	await page.keyboard.press('ArrowLeft');
	await expect(large).toBeHidden();
});

test('page turns are played to the end', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/characters/galadriel');
	await page.evaluate(() => {
		window.turns = [];
		new MutationObserver((changes) => {
			for (const { addedNodes, removedNodes } of changes) {
				for (const node of addedNodes) if (node.inert) node.start = performance.now();
				for (const node of removedNodes) {
					if (node.inert) window.turns.push(performance.now() - node.start);
				}
			}
		}).observe(document.querySelector('main'), { childList: true });
	});

	const book = page.locator('main > .spread');
	const steps = [
		page.getByRole('link', { name: 'Test Film' }),
		book.getByRole('button', { name: 'Contents' }),
		page.getByRole('button', { name: 'Open the large map' }),
		book.getByRole('button', { name: 'Next' }),
		book.getByRole('button', { name: 'Previous' }),
		book.getByRole('button', { name: 'Contents' })
	];
	for (const [i, step] of steps.entries()) {
		await step.click();
		await expect.poll(() => page.evaluate(() => window.turns.length)).toBe(i + 1);
	}
	for (const time of await page.evaluate(() => window.turns)) expect(time).toBeGreaterThan(400);
});

test('jumping to another film turns every page on the way', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/characters/galadriel');
	await page.getByRole('link', { name: 'Test Film' }).click();
	await expect(page.locator('main [inert]')).toHaveCount(0);

	const number = async () =>
		parseInt((await page.locator('main > .spread [aria-live]').textContent()).slice(5));
	await page.locator('main > .spread .film a', { hasText: 'Third Film' }).click();
	const turning = page.locator('main [inert] > :last-child > *');
	await expect(turning).not.toHaveCount(0);
	const leaves = await turning.count();
	await expect(page.locator('main [inert]')).toHaveCount(0);
	expect(leaves).toBeGreaterThan(3);
	expect(leaves).toBe(((await number()) - 1) / 2);
});

test('the page being read is kept when the window changes size', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('/characters/galadriel');
	await page.getByRole('link', { name: 'Test Film' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.locator('main > .spread .quotes [aria-live]')).toContainText('Page 3 of');
	const [line] = await inView(page);
	await page.setViewportSize({ width: 390, height: 844 });
	await expect.poll(() => inView(page)).toContain(line);
});

test('quotes can be read without JavaScript', async ({ browser }) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto('http://localhost:4173/characters/galadriel');
	await expect(page.getByText('First test line')).toBeVisible();
	await expect(page.getByText('A line from the second film')).toBeVisible();
	await page.close();
});

test('a character with no recorded facts still has a readable page', async ({ page }) => {
	await page.goto('/characters/zimrahin');
	await expect(page.getByText('Nothing more is written here about Zimrahin.')).toBeVisible();
});

test('searching from an open book returns to the library', async ({ page }) => {
	await page.goto('/characters/galadriel');
	await page.getByRole('searchbox').fill('gimli');
	await page.getByRole('searchbox').press('Enter');
	await expect(page.locator('.shelves .book')).toHaveText(['Gimli']);
});

test('old addresses lead to the new pages', async ({ page }) => {
	await page.goto('/characters');
	await expect(page).toHaveURL('/');
	await page.goto(`/fellowship/${frodo}`);
	await expect(page).toHaveURL(`/characters/${frodo}`);
});

test('pages are complete without JavaScript', async ({ request }) => {
	expect(await (await request.get('/')).text()).toContain('Galadriel');
	expect(await (await request.get('/characters/galadriel')).text()).toContain('Celeborn');
});

for (const [width, height] of [
	[320, 640],
	[390, 844],
	[768, 1024],
	[1280, 720]
]) {
	test(`layout fits a ${width}px wide screen`, async ({ page }) => {
		await page.setViewportSize({ width, height });

		for (const path of ['/', '/characters/galadriel', `/characters/${frodo}`]) {
			await page.goto(path);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			);
			expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
			await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();

			const cutOff = await page.locator('.book').evaluateAll((books) =>
				books
					.filter((book) => {
						const [name] = book.children;
						return name.scrollWidth > name.clientWidth || book.scrollHeight > book.clientHeight;
					})
					.map((book) => book.textContent)
			);
			expect(cutOff, `${path} has names that do not fit`).toEqual([]);
		}
	});
}
