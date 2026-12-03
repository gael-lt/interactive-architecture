import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop middleware wraps every change in a transaction", async ({
	page,
}) => {
	test.slow();
	await page.goto("/journey/bus-middleware");
	const firstRow = page.getByRole("row").filter({ hasText: "order-1" });

	await page.getByRole("button", { name: "Pick up", exact: true }).click();
	await completeCurrentAction(page, 34);
	await expect(
		page.getByText("Rejected: order-1 is placed, not ready", { exact: true }),
	).toBeVisible();
	await expect(firstRow).toContainText("placed");

	await page.getByRole("button", { name: "Start preparing" }).click();
	await completeCurrentAction(page, 40);
	await expect(firstRow).toContainText("preparing");
});
