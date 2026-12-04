import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Event Sourcing reads an item as it was in the past", async ({ page }) => {
	await page.goto("/event-sourcing");

	await page.getByRole("button", { name: "Change color" }).click();
	await completeCurrentAction(page, 7);

	await page.getByRole("button", { name: "Get Item" }).click();
	await completeCurrentAction(page, 7);
	await expect(page.getByText("square / rose", { exact: true })).toBeVisible();

	await page
		.getByRole("combobox", { name: "Read moment" })
		.selectOption("event 1");
	await page.getByRole("button", { name: "Get Item" }).click();
	await completeCurrentAction(page, 7);
	await expect(page.getByText("square / teal", { exact: true })).toBeVisible();
});
