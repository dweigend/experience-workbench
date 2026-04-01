import { expect, test } from "@playwright/test";

import { gotoAndStabilize } from "./support/visual";

test.describe("application smoke", () => {
	test("loads the catalog page", async ({ page }) => {
		await gotoAndStabilize(page, "/");

		await expect(page.locator("main").getByText("Catalog", { exact: true }).first()).toBeVisible();
	});

	test("loads the builder workspace", async ({ page }) => {
		await gotoAndStabilize(page, "/builder");

		await expect(page.locator(".bench-builder-workspace")).toBeVisible();
	});

	test("loads the settings workspace", async ({ page }) => {
		await gotoAndStabilize(page, "/opencode");

		await expect(
			page.locator("main").getByText("OpenCode Settings", { exact: true }).first(),
		).toBeVisible();
	});
});
