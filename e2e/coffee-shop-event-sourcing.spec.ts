import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Coffee shop stores every change as an event", async ({ page }) => {
	test.slow();
	await page.goto("/journey/event-sourcing");
	const events = page.getByRole("table", { name: "Write model: events" });
	await expect(
		events.getByRole("cell", { name: "OrderMarkedReady" }),
	).toHaveCount(1);

	await page
		.getByRole("combobox", { name: "Barista order" })
		.selectOption("order-2");
	await page.getByRole("button", { name: "Mark ready" }).click();
	await completeCurrentAction(page, 69);

	await expect(
		events.getByRole("cell", { name: "OrderMarkedReady" }),
	).toHaveCount(2);
});
