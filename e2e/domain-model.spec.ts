import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Domain Model protects its rule from both clients", async ({ page }) => {
	await page.goto("/domain-model");

	await page.getByRole("button", { name: "Change shape" }).click();
	await completeCurrentAction(page, 5);
	await expect(
		page.getByText("Rejected: a star must be amber, not teal", { exact: true }),
	).toBeVisible();

	await page.getByRole("button", { name: "Change color" }).click();
	await completeCurrentAction(page, 6);
	await page.getByRole("button", { name: "Change shape" }).click();
	await completeCurrentAction(page, 6);
	await expect(page.getByText("star / amber", { exact: true })).toBeVisible();
});
