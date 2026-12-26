/** Lowercases and strips accents, so "eowyn" finds "Éowyn". */
export function fold(text) {
	return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/**
 * The API's text comes from wiki links that were split with commas, for example
 * "November 3 ,3019" or "Before ,TA 1944".
 */
export function tidy(text) {
	return (text ?? '')
		.replace(/\(\s*,\s*/g, '(')
		.replace(/\s*,\s*\)/g, ')')
		.replace(/(\d)\s+,\s*/g, '$1, ')
		.replace(/-,\s*/g, ' ')
		.replace(/\s+,\s*/g, ' ')
		.replace(/,(?=\S)/g, ', ')
		.replace(/\bthe the\b/g, 'the')
		.replace(/\s+/g, ' ')
		.trim();
}
