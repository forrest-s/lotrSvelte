import { placeNamed } from './places.js';
import { RACES } from './races.js';
import { fold } from './text.js';

/** The class in races.css that sets a character's dye and emblem. */
export function raceClass(races) {
	return `race-${(races[0] ?? 'other').toLowerCase()}`;
}

/**
 * Whether a book matches the search text, the chosen letter and homeland, and any of the
 * chosen races. The text can also be the name of a homeland.
 */
export function matches(book, { query = '', letter = '', races = [], place = '' }) {
	const name = fold(book.name);
	return Boolean(
		(name.includes(fold(query)) || (book.place && book.place === placeNamed(query))) &&
		name.startsWith(fold(letter)) &&
		(!place || book.place === place) &&
		(!races.length || book.races.some((race) => races.includes(race)))
	);
}

/**
 * How many books each race has among those that match the other filters. Races add up, so
 * the ones already chosen make no difference.
 */
export function countRaces(books, filters = {}) {
	const found = books.filter((book) => matches(book, { ...filters, races: [] }));
	return RACES.map((race) => ({
		race,
		count: found.filter((book) => book.races.includes(race)).length,
		total: books.filter((book) => book.races.includes(race)).length
	}));
}

/** The first letters of the books that match the filters, whichever letter is chosen. */
export function firstLetters(books, filters = {}) {
	const found = books.filter((book) => matches(book, { ...filters, letter: '' }));
	return new Set(found.map((book) => fold(book.name)[0]?.toUpperCase()));
}

function hash(text) {
	let value = 2166136261;
	for (const character of text) value = Math.imul(value ^ character.codePointAt(0), 16777619);
	// The ids are nearly identical, so mix the bits to spread the results out.
	value = Math.imul(value ^ (value >>> 15), 2246822507);
	value = Math.imul(value ^ (value >>> 13), 3266489909);
	return (value ^ (value >>> 16)) >>> 0;
}

/**
 * How a book looks on the shelf. Sizes vary from book to book, but stay the same on
 * every visit. A book grows wider than this if its name has a long word.
 */
export function spineFor(book) {
	const seed = hash(book._id);

	return {
		width: (book.name.length > 18 ? 86 : 74) + (seed % 18),
		height: 0.8 + ((seed >>> 4) % 18) / 100,
		leaning: (seed >>> 7) % 19 === 0,
		wear: `${-(seed % 300)}px ${-((seed >>> 5) % 300)}px`
	};
}
