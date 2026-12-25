import { error } from '@sveltejs/kit';
import { getCharacters } from '#lib/server/lotr.js';

export async function entries() {
	const characters = await getCharacters();
	return [...characters.keys()].map((slug) => ({ slug }));
}

export async function load({ params }) {
	const character = (await getCharacters()).get(params.slug);
	if (!character) error(404, 'Character not found');
	return { character };
}
