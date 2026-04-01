import { test } from "@playwright/test";

import { expectPageScreenshot, gotoAndStabilize } from "./support/visual";

test.describe("visual regression", () => {
	test("matches the catalog UI", async ({ page }) => {
		await gotoAndStabilize(page, "/");

		await expectPageScreenshot(page, "catalog-page.png");
	});

	test("matches the builder workspace shell", async ({ page }) => {
		await gotoAndStabilize(page, "/builder");

		await expectPageScreenshot(page, "builder-page.png", {
			mask: [page.locator("iframe")],
		});
	});
});
