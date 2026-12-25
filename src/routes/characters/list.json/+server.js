import { toRaces } from '#lib/races.js';
import { getCharacters } from '#lib/server/lotr.js';

export const prerender = true;

// Served as its own file so the full list isn't repeated in every character page.
export async function GET() {
	const characters = await getCharacters();
	return Response.json(
		[...characters.values()].map(({ _id, name, race }) => ({ _id, name, races: toRaces(race) }))
	);
}
