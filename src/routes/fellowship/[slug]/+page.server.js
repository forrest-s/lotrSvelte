import { error } from '@sveltejs/kit';
import { FELLOWSHIP_IDS, getCharacters } from '#lib/server/lotr.js';

export function entries() {
	return FELLOWSHIP_IDS.map((slug) => ({ slug }));
}

export async function load({ params }) {
	const character = (await getCharacters()).get(params.slug);
	if (!character || !FELLOWSHIP_IDS.includes(params.slug)) error(404, 'Character not found');
	return { character };
}
