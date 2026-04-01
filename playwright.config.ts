import { defineConfig, devices } from "@playwright/test";

const previewPort = 4173;

export default defineConfig({
	testDir: "./tests/e2e",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [["html"], ["list"]] : [["list"]],
	expect: {
		toHaveScreenshot: {
			animations: "disabled",
			caret: "hide",
			maxDiffPixelRatio: 0.002,
			scale: "css",
		},
	},
	use: {
		baseURL: `http://127.0.0.1:${previewPort}`,
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
		video: "retain-on-failure",
	},
	webServer: {
		command: `bun run preview -- --host 127.0.0.1 --port ${previewPort}`,
		port: previewPort,
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
	},
	projects: [
		{
			name: "chromium",
			use: {
				...devices["Desktop Chrome"],
				viewport: { width: 1440, height: 960 },
			},
		},
	],
});
