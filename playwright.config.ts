import { defineConfig, devices } from '@playwright/test';

// With E2E_BASE_URL, the tests run against a server that is already up, such as the Docker image.
const baseURL = process.env.E2E_BASE_URL || 'http://localhost:3000';

export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	workers: 2,
	reporter: 'list',
	use: { baseURL, trace: 'retain-on-failure' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'mobile', use: { ...devices['Pixel 7'] } }
	],
	webServer: process.env.E2E_BASE_URL
		? undefined
		: { command: 'node build', url: `${baseURL}/api/config`, env: { ORIGIN: baseURL } }
});
