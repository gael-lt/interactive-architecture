import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop command bus routes every change to its handler", async ({
	page,
}) => {
	await page.goto("/journey/command-bus");
	const firstRow = page.getByRole("row").filter({ hasText: "order-1" });

	await page.getByRole("button", { name: "Pick up", exact: true }).click();
	await completeCurrentAction(page, 21);
	await expect(
		page.getByText("Rejected: order-1 is placed, not ready", { exact: true }),
	).toBeVisible();
	await expect(firstRow).toContainText("placed");

	await page.getByRole("button", { name: "Start preparing" }).click();
	await completeCurrentAction(page, 27);
	await expect(firstRow).toContainText("preparing");
});
