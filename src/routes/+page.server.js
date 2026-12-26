import { findPlace } from '#lib/places.js';
import { FELLOWSHIP_IDS, getCharacters } from '#lib/server/lotr.js';
import { toRaces } from '#lib/races.js';

const toBook = (character) => ({
	_id: character._id,
	name: character.name,
	races: toRaces(character.race),
	place: findPlace(character)
});

export async function load() {
	const characters = await getCharacters();
	return {
		books: [...characters.values()].map(toBook),
		fellowship: FELLOWSHIP_IDS.map((id) => toBook(characters.get(id)))
	};
}
