import { expect, test } from "@playwright/test";
import { completeCurrentAction, currentExplanation } from "./playback.ts";

const UPDATE_EVENT_COUNT = 7;

test("Previous returns to the preceding step of the current action", async ({
	page,
}) => {
	await page.goto("/transaction-script");
	await page.getByRole("button", { name: "Update Shape & Color" }).click();

	const tooltip = currentExplanation(page);
	const previous = tooltip.getByRole("button", { name: "← Previous" });
	await expect(previous).toBeDisabled();
	const firstEventId = await tooltip.getAttribute("data-event-id");

	await tooltip.getByRole("button", { name: "Next →" }).click();
	await expect(tooltip).not.toHaveAttribute("data-event-id", `${firstEventId}`);

	await previous.click();
	await expect(tooltip).toHaveAttribute("data-event-id", `${firstEventId}`);
	await expect(previous).toBeDisabled();

	await completeCurrentAction(page, UPDATE_EVENT_COUNT);
});
