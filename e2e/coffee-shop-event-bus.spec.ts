import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop event bus notifies the customer after the commit", async ({
	page,
}) => {
	test.slow();
	await page.goto("/journey/event-bus");

	await page
		.getByRole("combobox", { name: "Barista order" })
		.selectOption("order-2");
	await page.getByRole("button", { name: "Mark ready" }).click();
	await completeCurrentAction(page, 59);

	await expect(
		page.getByText("Grace: order-2 is ready", { exact: true }),
	).toBeVisible();
});
