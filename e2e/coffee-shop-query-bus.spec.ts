import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop query bus logs and answers every read", async ({ page }) => {
	await page.goto("/journey/query-bus");

	await page.getByRole("button", { name: "Get order", exact: true }).click();
	await completeCurrentAction(page, 19);

	await expect(
		page.getByText("order-1 is placed", { exact: true }),
	).toBeVisible();
	await expect(
		page.getByText("GetOrder answered", { exact: true }),
	).toBeVisible();
	await expect(page.getByText("No logs", { exact: true })).toHaveCount(1);
});
