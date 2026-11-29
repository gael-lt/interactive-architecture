import { expect, test } from "@playwright/test";
import { currentExplanation } from "./playback.ts";

test("Event Bus delivers to subscribers in registration order", async ({
	page,
}) => {
	await page.goto("/event-bus");
	await page.getByRole("button", { name: "Shape has changed" }).click();

	const tooltip = currentExplanation(page);
	const stepDetails = page.getByRole("complementary", { name: "Step details" });
	const next = tooltip.getByRole("button", { name: "Next →" });

	await next.click();
	await next.click();
	await expect(stepDetails).toContainText(
		"WhenShapeHasChangedDoSomething receives",
	);
	await next.click();
	await expect(stepDetails).toContainText(
		"WhenShapeHasChangedDoSomethingElse receives",
	);
	await tooltip.getByRole("button", { name: "End" }).click();
	await expect(tooltip).toHaveCount(0);
});
