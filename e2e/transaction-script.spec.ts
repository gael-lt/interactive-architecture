import { expect, test } from "@playwright/test";
import { completeCurrentAction, eventHistory } from "./playback.ts";

test("Transaction Script persists updates and reads the projected row", async ({
	page,
}) => {
	await page.goto("/transaction-script");

	const firstRow = page.getByRole("row").filter({ hasText: "item-1" });
	await expect(firstRow).toContainText("square");
	await expect(firstRow).toContainText("teal");

	await page
		.getByRole("combobox", { name: "Update item" })
		.selectOption("item-1");
	await page.getByRole("option", { name: "circle", exact: true }).click();
	await page.getByRole("option", { name: "amber", exact: true }).click();
	await page.getByRole("button", { name: "Update Shape & Color" }).click();
	await completeCurrentAction(page, 5);

	await expect(firstRow).toContainText("circle");
	await expect(firstRow).toContainText("amber");

	await page
		.getByRole("combobox", { name: "Read item" })
		.selectOption("item-1");
	await page.getByRole("button", { name: "Get Item" }).click();
	await completeCurrentAction(page, 4);

	await expect(page.getByText("circle / amber", { exact: true })).toBeVisible();
	await expect(eventHistory(page).getByRole("listitem")).toHaveCount(9);
});
