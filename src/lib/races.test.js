import { expect, it } from 'vitest';
import { toRaces } from './races.js';

it.each([
	['Human', ['Human']],
	['Men', ['Human']],
	['Elves', ['Elf']],
	['Uruk-hai,Orc', ['Uruk-hai', 'Orc']],
	['Goblin,Orc', ['Orc']],
	['Men, Wraith', ['Human']],
	['Dragon', []],
	['', []],
	[null, []],
	[undefined, []]
])('maps %j to %j', (race, expected) => {
	expect(toRaces(race)).toEqual(expected);
});
