import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop aggregate rejects an early pickup and accepts valid changes", async ({
	page,
}) => {
	await page.goto("/journey/domain-model");
	const firstRow = page.getByRole("row").filter({ hasText: "order-1" });

	await page.getByRole("button", { name: "Pick up", exact: true }).click();
	await completeCurrentAction(page, 10);
	await expect(
		page.getByText("Rejected: order-1 is placed, not ready", { exact: true }),
	).toBeVisible();
	await expect(firstRow).toContainText("placed");

	await page.getByRole("button", { name: "Start preparing" }).click();
	await completeCurrentAction(page, 12);
	await page.getByRole("button", { name: "Mark ready" }).click();
	await completeCurrentAction(page, 14);
	await expect(firstRow).toContainText("ready");
	await expect(page.getByText("Ada: order-1 is ready")).toBeVisible();

	await page.getByRole("button", { name: "Place order" }).click();
	await completeCurrentAction(page, 9);
	await expect(
		page.getByRole("row").filter({ hasText: "order-4" }),
	).toContainText("Margaret");
});
