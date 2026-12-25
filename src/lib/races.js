export const RACES = ['Human', 'Orc', 'Dwarf', 'Maiar', 'Ent', 'Elf', 'Hobbit', 'Uruk-hai'];

// The API mixes singular and plural names for the same race.
const ALIASES = {
	Men: 'Human',
	Orcs: 'Orc',
	Dwarves: 'Dwarf',
	Ents: 'Ent',
	Elves: 'Elf',
	Hobbits: 'Hobbit'
};

/** Turns an API race such as "Goblin,Orc" or "Elves" into the filters it belongs to. */
export function toRaces(race) {
	return (race ?? '')
		.split(',')
		.map((name) => ALIASES[name.trim()] ?? name.trim())
		.filter((name) => RACES.includes(name));
}
