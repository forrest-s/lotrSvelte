import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

// Kept with other build caches: never committed, and reused between builds on Vercel.
// Each API address has its own file, so test data can't end up in the real site.
const fileFor = (url) => `node_modules/.cache/lotr/${url.replace(/\W+/g, '-')}.json`;

/** The last data downloaded from this address and its age in hours, if there is any. */
export async function readCopy(url) {
	try {
		const file = fileFor(url);
		const [text, { mtimeMs }] = await Promise.all([readFile(file, 'utf8'), stat(file)]);
		return { data: JSON.parse(text), hours: (Date.now() - mtimeMs) / 3_600_000 };
	} catch {
		return undefined;
	}
}

export async function saveCopy(url, data) {
	try {
		await mkdir(dirname(fileFor(url)), { recursive: true });
		await writeFile(fileFor(url), JSON.stringify(data));
	} catch (error) {
		console.warn(`Could not save a copy of the API data: ${error.message}`);
	}
}
