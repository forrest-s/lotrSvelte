import { setTimeout as wait } from 'node:timers/promises';
import { dev } from '$app/env';
import { API_URL, LOTR_KEY } from '$app/env/private';
import { readCopy, saveCopy } from './saved-copy.js';

const PAGE_SIZE = 1000;
const MAX_WAITS = 3;

// In the order they stand on the shelf.
export const FELLOWSHIP_IDS = [
	'5cd99d4bde30eff6ebccfc15', // Frodo
	'5cd99d4bde30eff6ebccfd0d', // Sam
	'5cd99d4bde30eff6ebccfc7c', // Merry
	'5cd99d4bde30eff6ebccfe2e', // Pippin
	'5cd99d4bde30eff6ebccfea0', // Gandalf
	'5cd99d4bde30eff6ebccfbe6', // Aragorn
	'5cd99d4bde30eff6ebccfd81', // Legolas
	'5cd99d4bde30eff6ebccfd23', // Gimli
	'5cd99d4bde30eff6ebccfc57' // Boromir
];

class RateLimitError extends Error {}

/** Requests one page, waiting for the rate limit to reset if `patient`. */
async function request(path, headers, patient) {
	for (let waits = 0; ; waits++) {
		const response = await fetch(`${API_URL}/${path}`, { headers });
		if (response.ok) return response.json();
		if (response.status !== 429) {
			throw new Error(`The One API returned ${response.status} for /${path}`);
		}
		if (!patient || waits === MAX_WAITS) {
			throw new RateLimitError('The One API is over its request limit. Try again in 10 minutes.');
		}
		const seconds = Number(response.headers.get('retry-after')) || 60;
		console.warn(`The One API is over its request limit. Trying again in ${seconds} seconds.`);
		await wait((seconds + 1) * 1000);
	}
}

/** Fetches every page of a collection. */
async function fetchAll(endpoint, patient) {
	if (!LOTR_KEY) {
		throw new Error('LOTR_KEY is not set. Copy .env.example to .env and add your API key.');
	}

	const authorization = LOTR_KEY.startsWith('Bearer ') ? LOTR_KEY : `Bearer ${LOTR_KEY}`;
	const docs = [];
	let page = 1;
	let pages;

	do {
		const path = `${endpoint}?limit=${PAGE_SIZE}&page=${page}`;
		const body = await request(path, { authorization }, patient);
		docs.push(...body.docs);
		pages = body.pages ?? 1;
	} while (page++ < pages);

	return docs;
}

/**
 * Downloads everything and keeps a copy on disk. The copy is used for a day in
 * development, and whenever the API is over its limit.
 */
async function loadCollections() {
	const copy = await readCopy(API_URL);
	if (dev && copy?.hours < 24) return copy.data;

	try {
		const data = {};
		for (const endpoint of ['character', 'movie', 'quote']) {
			data[endpoint] = await fetchAll(endpoint, !copy);
		}
		await saveCopy(API_URL, data);
		return data;
	} catch (error) {
		if (!copy || !(error instanceof RateLimitError)) throw error;
		console.warn(
			`The One API is over its request limit. Using data from ${Math.round(copy.hours)} hours ago.`
		);
		return copy.data;
	}
}

async function fetchCharacters() {
	const { character: characters, movie: movies, quote: quotes } = await loadCollections();

	const movieNames = new Map(movies.map((movie) => [movie._id, movie.name.trim()]));
	const quotesByCharacter = Map.groupBy(quotes, (quote) => quote.character);

	// The API also lists a couple of stray wiki user pages, and files the lines of
	// unnamed speakers under a placeholder.
	const sorted = characters
		.filter(({ name }) => !name.startsWith('User:'))
		.map((character) =>
			character.name === 'MINOR_CHARACTER' ? { ...character, name: 'Minor character' } : character
		)
		.sort((a, b) => a.name.localeCompare(b.name, 'en'));

	return new Map(
		sorted.map((character) => [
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
 * All characters in alphabetical order with their quotes, keyed by id. The API allows
 * 100 requests per 10 minutes, shared by everyone who uses it, so everything is
 * fetched once and shared by all pages.
 */
export function getCharacters() {
	cache ??= fetchCharacters().catch((error) => {
		cache = undefined;
		throw error;
	});
	return cache;
}
