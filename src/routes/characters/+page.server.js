import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

// The character list now lives on the home page.
export function load() {
	redirect(308, resolve('/'));
}
