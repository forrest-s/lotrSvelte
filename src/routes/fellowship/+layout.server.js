import { FELLOWSHIP_IDS, getCharacters } from '#lib/server/lotr.js';

export async function load() {
	const characters = await getCharacters();
	return {
		fellowship: [...characters.values()]
			.filter(({ _id }) => FELLOWSHIP_IDS.includes(_id))
			.map(({ _id, name }) => ({ _id, name }))
	};
}
