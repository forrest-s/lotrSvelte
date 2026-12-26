import { fold } from './text.js';

// Where each homeland sits on MapSvg.svg, as fractions of its width and height.
// Run `npm run images` after changing this file to redraw the map crops.
export const PLACES = {
	shire: { name: 'The Shire', x: 0.2565, y: 0.275, caption: 'The Shire, marked at Hobbiton' },
	buckland: { name: 'Buckland', x: 0.292, y: 0.285, caption: 'Buckland and the Old Forest' },
	bree: { name: 'Bree', x: 0.325, y: 0.281, caption: 'Bree' },
	arthedain: { name: 'Arthedain', x: 0.311, y: 0.208, caption: 'Arthedain, marked at Fornost' },
	arnor: { name: 'Arnor', x: 0.253, y: 0.205, caption: 'Arnor, marked at Annúminas' },
	lindon: { name: 'Lindon', x: 0.17, y: 0.272, caption: 'The Grey Havens' },
	eregion: { name: 'Eregion', x: 0.466, y: 0.352, caption: 'Eregion' },
	rivendell: { name: 'Rivendell', x: 0.4835, y: 0.2645, caption: 'Rivendell' },
	moria: { name: 'Moria', x: 0.475, y: 0.372, caption: 'Khazad-dûm, also called Moria' },
	lorien: { name: 'Lothlórien', x: 0.52, y: 0.416, caption: 'Lothlórien' },
	'dol-guldur': { name: 'Dol Guldur', x: 0.583, y: 0.412, caption: 'Dol Guldur in Mirkwood' },
	woodland: {
		name: 'The Woodland Realm',
		x: 0.638,
		y: 0.187,
		caption: 'The Woodland Realm in Mirkwood'
	},
	erebor: { name: 'Erebor', x: 0.665, y: 0.171, caption: 'Erebor, the Lonely Mountain' },
	'lake-town': { name: 'Lake-town', x: 0.665, y: 0.2, caption: 'Esgaroth, also called Lake-town' },
	'grey-mountains': { name: 'The Grey Mountains', x: 0.6, y: 0.122, caption: 'The Grey Mountains' },
	isengard: { name: 'Isengard', x: 0.44, y: 0.543, caption: 'Isengard' },
	rohan: { name: 'Rohan', x: 0.493, y: 0.624, caption: 'Rohan, marked at Edoras' },
	gondor: { name: 'Gondor', x: 0.642, y: 0.684, caption: 'Gondor, marked at Minas Tirith' },
	'minas-morgul': { name: 'Minas Morgul', x: 0.664, y: 0.699, caption: 'Minas Morgul' }
};

const REALMS = {
	Shire: 'shire',
	Buckland: 'buckland',
	'Old Forest': 'buckland',
	Bree: 'bree',
	Arthedain: 'arthedain',
	Arnor: 'arnor',
	Lindon: 'lindon',
	Eregion: 'eregion',
	Rivendell: 'rivendell',
	'Khazad-dûm': 'moria',
	'Khazad-dum': 'moria',
	Moria: 'moria',
	'Doors of Durin': 'moria',
	Lórien: 'lorien',
	Lothlórien: 'lorien',
	'Dol Guldur': 'dol-guldur',
	'Woodland Realm': 'woodland',
	'Lonely Mountain': 'erebor',
	Dale: 'erebor',
	'Lake-town': 'lake-town',
	'Grey Mountains': 'grey-mountains',
	Isengard: 'isengard',
	Rohan: 'rohan',
	Gondor: 'gondor',
	'Reunited Kingdom': 'gondor',
	'Minas Morgul': 'minas-morgul',
	'Minas Ithil': 'minas-morgul'
};

// The API lists no realm for these members of the Fellowship.
const HOMES = {
	'5cd99d4bde30eff6ebccfc15': 'shire',
	'5cd99d4bde30eff6ebccfd0d': 'shire',
	'5cd99d4bde30eff6ebccfe2e': 'shire',
	'5cd99d4bde30eff6ebccfc7c': 'buckland',
	'5cd99d4bde30eff6ebccfd23': 'erebor'
};

/** The key in PLACES for a character's homeland, if it is on the map. */
export function findPlace({ _id, realm }) {
	const known = (realm ?? '').split(',').find((name) => REALMS[name.trim()]);
	return known ? REALMS[known.trim()] : HOMES[_id];
}

const plain = (name) => fold(name).replace(/^the /, '');
const byName = new Map([
	...Object.entries(REALMS).map(([name, place]) => [plain(name), place]),
	...Object.entries(PLACES).map(([place, { name }]) => [plain(name), place])
]);

/** The key in PLACES for a name that someone has typed in full, such as "the shire". */
export function placeNamed(text) {
	return byName.get(plain(text));
}
