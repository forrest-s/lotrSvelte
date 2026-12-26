import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';
import { FELLOWSHIP_IDS } from '#lib/server/lotr.js';

export function entries() {
	return FELLOWSHIP_IDS.map((slug) => ({ slug }));
}

// Members of the Fellowship no longer have a second page of their own.
export function load({ params }) {
	redirect(308, resolve('/characters/[slug]', { slug: params.slug }));
}
