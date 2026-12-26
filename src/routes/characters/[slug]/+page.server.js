import { error } from '@sveltejs/kit';
import { findPlace } from '#lib/places.js';
import { toRaces } from '#lib/races.js';
import { getCharacters } from '#lib/server/lotr.js';
import { tidy } from '#lib/text.js';

const NEIGHBOURS = 16;
const FILMS = ['The Fellowship of the Ring', 'The Two Towers', 'The Return of the King'];
const FACTS = {
	Born: 'birth',
	Died: 'death',
	Race: 'race',
	Realm: 'realm',
	Spouse: 'spouse',
	Gender: 'gender',
	Hair: 'hair',
	Height: 'height'
};

export async function entries() {
	const characters = await getCharacters();
	return [...characters.keys()].map((slug) => ({ slug }));
}

export async function load({ params }) {
	const characters = await getCharacters();
	const character = characters.get(params.slug);
	if (!character) error(404, 'There is no book by that name');

	// The books on either side, wrapping around at the ends of the alphabet.
	const all = [...characters.values()];
	const position = all.indexOf(character);
	const reach = Math.min(NEIGHBOURS, Math.floor((all.length - 1) / 2));
	const shelf = Array.from(
		{ length: reach * 2 + 1 },
		(_, i) => all[(position - reach + i + all.length) % all.length]
	);

	const films = [...Map.groupBy(character.quotes, (quote) => quote.movie)]
		.sort(([a], [b]) => FILMS.indexOf(a) - FILMS.indexOf(b))
		.map(([title, quotes]) => ({ title, lines: quotes.map((quote) => quote.dialog) }));

	return {
		id: character._id,
		name: character.name,
		races: toRaces(character.race),
		wikiUrl: character.wikiUrl,
		facts: Object.entries(FACTS)
			.map(([label, key]) => ({ label, value: tidy(character[key]) }))
			.filter(({ value }) => value),
		films,
		place: findPlace(character) ?? null,
		shelf: shelf.map(({ _id, name, race }) => ({ _id, name, races: toRaces(race) }))
	};
}
