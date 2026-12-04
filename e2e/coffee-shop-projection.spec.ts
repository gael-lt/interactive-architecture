import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop projections keep the read models up to date", async ({
	page,
}) => {
	test.slow();
	await page.goto("/journey/projection");

	await page
		.getByRole("combobox", { name: "Barista order" })
		.selectOption("order-2");
	await page.getByRole("button", { name: "Mark ready" }).click();
	await completeCurrentAction(page, 69);
	await expect(
		page
			.getByRole("table", { name: "Read model: pickup_screen" })
			.getByRole("cell", { name: "Grace" }),
	).toBeVisible();

	await page.getByRole("button", { name: "Get pickup screen" }).click();
	await completeCurrentAction(page, 20);
	await expect(
		page.getByText("Ready: Linus, Grace", { exact: true }),
	).toBeVisible();
});
