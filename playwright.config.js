import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	use: { baseURL: 'http://localhost:4173' },
	webServer: [
		{ command: 'node tests/mock-api.js', port: 4319 },
		{
			command: 'npm run build && npm run preview',
			port: 4173,
			env: { API_URL: 'http://127.0.0.1:4319', LOTR_KEY: 'test' }
		}
	]
});
