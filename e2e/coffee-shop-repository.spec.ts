import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop repository loads and saves orders for the controllers", async ({
	page,
}) => {
	await page.goto("/journey/repository");
	const firstRow = page.getByRole("row").filter({ hasText: "order-1" });

	await page.getByRole("button", { name: "Pick up", exact: true }).click();
	await completeCurrentAction(page, 13);
	await expect(
		page.getByText("Rejected: order-1 is placed, not ready", { exact: true }),
	).toBeVisible();
	await expect(firstRow).toContainText("placed");

	await page.getByRole("button", { name: "Start preparing" }).click();
	await completeCurrentAction(page, 19);
	await expect(firstRow).toContainText("preparing");

	await page.getByRole("button", { name: "Place order" }).click();
	await completeCurrentAction(page, 13);
	await expect(
		page.getByRole("row").filter({ hasText: "order-4" }),
	).toContainText("Margaret");
});
