import { API_URL, LOTR_KEY } from '$app/env/private';

const PAGE_SIZE = 1000;

export const FELLOWSHIP_IDS = [
	'5cd99d4bde30eff6ebccfd0d',
	'5cd99d4bde30eff6ebccfbe6',
	'5cd99d4bde30eff6ebccfea0',
	'5cd99d4bde30eff6ebccfc7c',
	'5cd99d4bde30eff6ebccfe2e',
	'5cd99d4bde30eff6ebccfd23',
	'5cd99d4bde30eff6ebccfd81',
	'5cd99d4bde30eff6ebccfc57',
	'5cd99d4bde30eff6ebccfc15'
];

/** Fetches every page of a collection. */
async function fetchAll(endpoint) {
	if (!LOTR_KEY) {
		throw new Error('LOTR_KEY is not set. Copy .env.example to .env and add your API key.');
	}

	const authorization = LOTR_KEY.startsWith('Bearer ') ? LOTR_KEY : `Bearer ${LOTR_KEY}`;
	const docs = [];
	let page = 1;
	let pages;

	do {
		const response = await fetch(`${API_URL}/${endpoint}?limit=${PAGE_SIZE}&page=${page}`, {
			headers: { authorization }
		});
		if (!response.ok) {
			throw new Error(`The One API returned ${response.status} for /${endpoint}`);
		}
		const body = await response.json();
		docs.push(...body.docs);
		pages = body.pages ?? 1;
	} while (page++ < pages);

	return docs;
}

async function fetchCharacters() {
	const [characters, movies, quotes] = await Promise.all([
		fetchAll('character'),
		fetchAll('movie'),
		fetchAll('quote')
	]);

	const movieNames = new Map(movies.map((movie) => [movie._id, movie.name]));
	const quotesByCharacter = Map.groupBy(quotes, (quote) => quote.character);

	return new Map(
		characters.map((character) => [
			character._id,
			{
				...character,
				quotes: (quotesByCharacter.get(character._id) ?? []).map((quote) => ({
					id: quote._id,
					dialog: quote.dialog,
					movie: movieNames.get(quote.movie) ?? ''
				}))
			}
		])
	);
}

let cache;

/**
 * All characters with their quotes, keyed by id. The API allows 100 requests per
 * 10 minutes, so everything is fetched once and shared by all pages.
 */
export function getCharacters() {
	cache ??= fetchCharacters().catch((error) => {
		cache = undefined;
		throw error;
	});
	return cache;
}
