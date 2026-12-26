import { expect, it } from 'vitest';
import { tidy } from './text.js';

it.each([
	['March 1 ,2931', 'March 1, 2931'],
	['Before ,TA 1944', 'Before TA 1944'],
	['Mid ,March ,3019', 'Mid March 3019'],
	['Early-,Fourth Age', 'Early Fourth Age'],
	['Reunited Kingdom,Arnor,Gondor', 'Reunited Kingdom, Arnor, Gondor'],
	[
		'Unknown (Last sighting ,September 29 ,3021,) (,SR 1421,)',
		'Unknown (Last sighting September 29, 3021) (SR 1421)'
	],
	['Before the the Shaping of Arda', 'Before the Shaping of Arda'],
	['', ''],
	[undefined, '']
])('tidies %j', (text, expected) => {
	expect(tidy(text)).toBe(expected);
});
