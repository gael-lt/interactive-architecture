import { expect, test } from "@playwright/test";
import { currentExplanation, eventHistory } from "./playback.ts";

test("Query Bus reveals its deterministic result only at client receipt", async ({
	page,
}) => {
	await page.goto("/query-bus");
	await page.getByRole("button", { name: "Get color" }).click();

	const tooltip = currentExplanation(page);
	for (let cursor = 1; cursor < 4; cursor += 1) {
		await tooltip.getByRole("button", { name: "Next →" }).click();
	}
	await expect(tooltip).toHaveAttribute(
		"data-event-id",
		"action-0.3.QueryResultReturned",
	);
	await expect(page.getByText("No result", { exact: true })).toBeVisible();

	await tooltip.getByRole("button", { name: "Next →" }).click();
	await expect(page.getByText("color=emerald", { exact: true })).toBeVisible();
	await tooltip.getByRole("button", { name: "End" }).click();

	await expect(eventHistory(page).getByRole("listitem")).toHaveCount(5);
});
