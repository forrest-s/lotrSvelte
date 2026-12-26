import { describe, expect, it } from 'vitest';
import { countRaces, firstLetters, matches, raceClass, spineFor } from './books.js';

const eowyn = { _id: 'a1', name: 'Éowyn', races: ['Human'], place: 'rohan' };

describe('matches', () => {
	it.each([
		[{}, true],
		[{ query: 'eow' }, true],
		[{ query: ' WYN ' }, true],
		[{ query: 'frodo' }, false],
		[{ letter: 'E' }, true],
		[{ letter: 'F' }, false],
		[{ races: ['Elf', 'Human'] }, true],
		[{ races: ['Elf'] }, false],
		[{ place: 'rohan' }, true],
		[{ place: 'gondor' }, false],
		[{ query: 'Rohan' }, true],
		[{ query: 'Gondor' }, false],
		[{ query: 'eow', letter: 'E', races: ['Elf'] }, false]
	])('%j gives %s', (filters, expected) => {
		expect(matches(eowyn, filters)).toBe(expected);
	});
});

it('counts a mixed race under each of its filters', () => {
	const counts = countRaces([eowyn, { name: 'Grishnákh', races: ['Orc', 'Uruk-hai'] }]);
	expect(counts.filter(({ count }) => count).map(({ race }) => race)).toEqual([
		'Human',
		'Orc',
		'Uruk-hai'
	]);
});

describe('what the filters still find', () => {
	const books = [
		eowyn,
		{ name: 'Frodo Baggins', races: ['Hobbit'], place: 'shire' },
		{ name: 'Fredegar Bolger', races: ['Hobbit'], place: 'shire' },
		{ name: 'Treebeard', races: ['Ent'] }
	];
	const counts = (filters) =>
		Object.fromEntries(
			countRaces(books, filters)
				.filter(({ count }) => count)
				.map(({ race, count }) => [race, count])
		);

	it.each([
		[{}, { Human: 1, Hobbit: 2, Ent: 1 }],
		[{ query: 'fro' }, { Hobbit: 1 }],
		[{ letter: 'T' }, { Ent: 1 }],
		[{ place: 'rohan' }, { Human: 1 }],
		[{ races: ['Ent'] }, { Human: 1, Hobbit: 2, Ent: 1 }],
		[{ query: 'nobody' }, {}]
	])('counts races for %j', (filters, expected) => {
		expect(counts(filters)).toEqual(expected);
	});

	it('remembers the full count', () => {
		const hobbits = countRaces(books, { query: 'fro' }).find(({ race }) => race === 'Hobbit');
		expect(hobbits).toEqual({ race: 'Hobbit', count: 1, total: 2 });
	});

	it.each([
		[{}, 'EFT'],
		[{ races: ['Ent'] }, 'T'],
		[{ letter: 'F' }, 'EFT'],
		[{ letter: 'F', races: ['Ent', 'Human'] }, 'ET'],
		[{ query: 'nobody' }, '']
	])('lists letters for %j', (filters, expected) => {
		expect([...firstLetters(books, filters)].sort().join('')).toBe(expected);
	});
});

it('falls back to a plain dye for characters without a listed race', () => {
	expect(raceClass(['Uruk-hai'])).toBe('race-uruk-hai');
	expect(raceClass([])).toBe('race-other');
});

it.each(['Bó', 'Aragorn II Elessar', 'Gormadoc "Deepdelver" Brandybuck'])(
	'gives %j a steady spine that fits the shelf',
	(name) => {
		const book = { _id: 'x', name, races: [] };
		expect(spineFor(book)).toEqual(spineFor(book));
		expect(spineFor(book).height).toBeGreaterThanOrEqual(0.8);
		expect(spineFor(book).height).toBeLessThan(1);
	}
);
