import { expect, test } from "@playwright/test";
import {
	completeCurrentAction,
	currentExplanation,
	eventHistory,
} from "./playback.ts";

test.describe("Command Bus guided playback", () => {
	test("runs each action through tooltip Next and End controls", async ({
		page,
	}) => {
		await page.goto("/command-bus");

		const changeShape = page.getByRole("button", { name: "Change shape" });
		const tooltip = currentExplanation(page);
		await expect(
			page.getByRole("region", { name: "Playback controls" }),
		).toHaveCount(0);
		await changeShape.click();

		await expect(changeShape).toBeDisabled();
		await expect(tooltip).toHaveAttribute(
			"data-event-id",
			"action-0.0.CommandDispatched",
		);
		await tooltip.getByRole("button", { name: "Next →" }).click();
		await expect(tooltip).toHaveAttribute(
			"data-event-id",
			"action-0.1.CommandRouted",
		);
		await tooltip.getByRole("button", { name: "Next →" }).click();
		await expect(tooltip.getByRole("button", { name: "End" })).toBeVisible();
		await tooltip.getByRole("button", { name: "End" }).click();

		await expect(tooltip).toHaveCount(0);
		await expect(eventHistory(page).getByRole("listitem")).toHaveCount(3);
		await expect(changeShape).toBeEnabled();

		await page.getByRole("button", { name: "Change color" }).click();
		await completeCurrentAction(page, 3);
		await expect(eventHistory(page).getByRole("listitem")).toHaveCount(6);
	});

	test("preserves manual stepping with reduced motion", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/command-bus");

		await expect(page.locator('[data-reduced-motion="true"]')).toBeVisible();
		await page.getByRole("button", { name: "Change color" }).click();
		await completeCurrentAction(page, 3);
		await expect(eventHistory(page).getByRole("listitem")).toHaveCount(3);
	});
});
