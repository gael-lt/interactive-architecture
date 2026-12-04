import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Projection groups items by their new color", async ({ page }) => {
	await page.goto("/projection");

	await page.getByRole("button", { name: "Change color" }).click();
	await completeCurrentAction(page, 7);
	await page.getByRole("button", { name: "Find items" }).click();
	await completeCurrentAction(page, 3);

	await expect(page.getByText("item-3, item-1", { exact: true })).toHaveCount(
		2,
	);
});
