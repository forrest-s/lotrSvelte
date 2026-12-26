// A tiny stand-in for The One API so the site can be built and tested without a key.
import { createServer } from 'node:http';

const fellowship = {
	'5cd99d4bde30eff6ebccfbe6': ['Aragorn II Elessar', 'Human'],
	'5cd99d4bde30eff6ebccfc57': ['Boromir', 'Human'],
	'5cd99d4bde30eff6ebccfc15': ['Frodo Baggins', 'Hobbit'],
	'5cd99d4bde30eff6ebccfea0': ['Gandalf', 'Maiar'],
	'5cd99d4bde30eff6ebccfd23': ['Gimli', 'Dwarf'],
	'5cd99d4bde30eff6ebccfd81': ['Legolas', 'Elf'],
	'5cd99d4bde30eff6ebccfc7c': ['Meriadoc Brandybuck', 'Hobbit'],
	'5cd99d4bde30eff6ebccfe2e': ['Peregrin Took', 'Hobbit'],
	'5cd99d4bde30eff6ebccfd0d': ['Samwise Gamgee', 'Hobbit']
};

const collections = {
	character: [
		...Object.entries(fellowship).map(([_id, [name, race]]) => ({ _id, name, race })),
		{
			_id: 'galadriel',
			name: 'Galadriel',
			race: 'Elves',
			realm: 'Lothlórien',
			spouse: 'Celeborn',
			birth: 'Before ,FA 1'
		},
		{ _id: 'eowyn', name: 'Éowyn', race: 'Men' },
		{ _id: 'zimrahin', name: 'Zimrahin' },
		{ _id: 'user', name: 'User:Someone/Page' }
	],
	movie: [
		{ _id: 'film', name: 'Test Film' },
		{ _id: 'second', name: 'Second Film' },
		{ _id: 'third', name: 'Third Film' }
	],
	quote: [
		{ _id: 'q1', dialog: 'First test line', movie: 'film', character: 'galadriel' },
		{ _id: 'q2', dialog: 'Second test line', movie: 'film', character: 'galadriel' },
		// Enough lines of different lengths to fill several pages.
		...Array.from({ length: 60 }, (_, i) => ({
			_id: `more-${i}`,
			dialog: `Test line ${i + 3} ${'and so on '.repeat((i * 7) % 23)}`.trim(),
			movie: 'film',
			character: 'galadriel'
		})),
		{
			_id: 'q3',
			dialog: 'A line from the second film',
			movie: 'second',
			character: 'galadriel'
		},
		...Array.from({ length: 30 }, (_, i) => ({
			_id: `last-${i}`,
			dialog: `Closing line ${i + 1}`,
			movie: 'third',
			character: 'galadriel'
		}))
	]
};

createServer((request, response) => {
	const { pathname } = new URL(request.url, 'http://localhost');
	const docs = collections[pathname.slice(1)];
	const status = !docs ? 404 : request.headers.authorization === 'Bearer test' ? 200 : 401;
	response.writeHead(status, { 'content-type': 'application/json' });
	response.end(JSON.stringify(status === 200 ? { docs, page: 1, pages: 1 } : {}));
}).listen(4319, '127.0.0.1');
