import { expect, type Locator, type Page } from "@playwright/test";

export async function gotoAndStabilize(page: Page, path: string) {
	await page.goto(path, { waitUntil: "networkidle" });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.waitForLoadState("networkidle");
	await page.waitForFunction(() => document.fonts?.status === "loaded");
	await page.addStyleTag({
		content: `
			*,
			*::before,
			*::after {
				animation: none !important;
				transition: none !important;
				caret-color: transparent !important;
			}
		`,
	});
}

export async function expectPageScreenshot(
	page: Page,
	name: string,
	options?: {
		mask?: Locator[];
	},
) {
	await expect(page).toHaveScreenshot(name, {
		fullPage: true,
		mask: options?.mask ?? [],
	});
}
