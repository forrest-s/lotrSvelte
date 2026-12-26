import { defineEnvVars } from '@sveltejs/kit/env';

// Only needed while building (every page is prerendered), so a missing key is
// reported by the API client instead of stopping the deployed app from starting.
export const variables = defineEnvVars({
	LOTR_KEY: {
		description: 'API key for the-one-api.dev',
		schema: (value) => value ?? ''
	},
	API_URL: {
		description: 'Base URL of The One API',
		schema: (value) => value || 'https://the-one-api.dev/v2'
	}
});
