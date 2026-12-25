import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ API_URL: 'http://api.test/v2', LOTR_KEY: 'secret' }));
vi.mock('$app/env/private', () => env);

const collections = {
	character: [
		{ _id: 'c1', name: 'Frodo' },
		{ _id: 'c2', name: 'Rosie' }
	],
	movie: [{ _id: 'm1', name: 'The Two Towers' }],
	quote: [
		{ _id: 'q1', dialog: 'one', movie: 'm1', character: 'c1' },
		{ _id: 'q2', dialog: 'two', movie: 'unknown', character: 'c1' }
	]
};

// Serves one document per page so that pagination is exercised.
function respond(url) {
	const { pathname, searchParams } = new URL(url);
	const docs = collections[pathname.split('/').at(-1)];
	const page = Number(searchParams.get('page'));
	return Response.json({ docs: docs.slice(page - 1, page), pages: docs.length });
}

describe('getCharacters', () => {
	let fetch;
	let getCharacters;

	beforeEach(async () => {
		env.LOTR_KEY = 'secret';
		fetch = vi.fn(async (url) => respond(url));
		vi.stubGlobal('fetch', fetch);
		vi.resetModules();
		({ getCharacters } = await import('./lotr.js'));
	});

	it('reads every page and joins quotes with their movie', async () => {
		const characters = await getCharacters();

		expect([...characters.keys()]).toEqual(['c1', 'c2']);
		expect(characters.get('c1').quotes).toEqual([
			{ id: 'q1', dialog: 'one', movie: 'The Two Towers' },
			{ id: 'q2', dialog: 'two', movie: '' }
		]);
		expect(characters.get('c2').quotes).toEqual([]);
	});

	it('only calls the API once however many pages ask for data', async () => {
		await Promise.all([getCharacters(), getCharacters()]);
		await getCharacters();

		expect(fetch).toHaveBeenCalledTimes(5);
	});

	it.each(['secret', 'Bearer secret'])('sends the key %j as a bearer token', async (key) => {
		env.LOTR_KEY = key;
		await getCharacters();

		expect(fetch.mock.calls[0][1].headers.authorization).toBe('Bearer secret');
	});

	it('reports API errors and retries on the next call', async () => {
		fetch.mockImplementationOnce(async () => new Response('', { status: 429 }));

		await expect(getCharacters()).rejects.toThrow('returned 429');
		await expect(getCharacters()).resolves.toHaveProperty('size', 2);
	});

	it('explains a missing key', async () => {
		env.LOTR_KEY = '';

		await expect(getCharacters()).rejects.toThrow('LOTR_KEY is not set');
	});
});
