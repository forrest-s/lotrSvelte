import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { findPlace, placeNamed, PLACES } from './places.js';

it.each([
	[{ realm: 'Rohan' }, 'rohan'],
	[{ realm: 'Reunited Kingdom,Arnor,Gondor' }, 'gondor'],
	[{ realm: 'Númenor' }, undefined],
	[{}, undefined],
	[{ _id: '5cd99d4bde30eff6ebccfc15' }, 'shire']
])('finds the homeland of %j', (character, expected) => {
	expect(findPlace(character)).toBe(expected);
});

it.each([
	['rohan', 'rohan'],
	['the shire', 'shire'],
	['Shire', 'shire'],
	['lorien', 'lorien'],
	['khazad-dum', 'moria'],
	['the', undefined],
	['roh', undefined],
	['', undefined]
])('reads %j as a homeland', (text, expected) => {
	expect(placeNamed(text)).toBe(expected);
});

it.each(Object.keys(PLACES))('has a map of %s', (place) => {
	expect(existsSync(`src/lib/images/maps/${place}.webp`)).toBe(true);
});
