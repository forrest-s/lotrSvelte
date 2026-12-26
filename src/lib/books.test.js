import { describe, expect, it } from 'vitest';
import { countRaces, matches, raceClass, spineFor } from './books.js';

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
	const counts = countRaces([eowyn, { races: ['Orc', 'Uruk-hai'] }]);
	expect(counts.filter(({ count }) => count).map(({ race }) => race)).toEqual([
		'Human',
		'Orc',
		'Uruk-hai'
	]);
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
