import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Repository translates between items and rows", async ({ page }) => {
	await page.goto("/repository");

	await page.getByLabel("Update item").selectOption("item-2");
	await page.getByRole("button", { name: "Update Shape & Color" }).click();
	await completeCurrentAction(page, 7);
	await expect(
		page.getByRole("row").filter({ hasText: "item-2" }),
	).toContainText("teal square");

	await page.getByLabel("Read item").selectOption("item-3");
	await page.getByRole("button", { name: "Get Item" }).click();
	await completeCurrentAction(page, 7);
	await expect(page.getByText("circle / rose", { exact: true })).toBeVisible();
});
