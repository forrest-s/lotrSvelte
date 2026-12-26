import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

// The Fellowship now has its own shelf on the home page.
export function load() {
	redirect(308, resolve('/'));
}
