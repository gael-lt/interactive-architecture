import { expect, test } from "@playwright/test";
import { completeCurrentAction, eventHistory } from "./playback.ts";

test("Event Bus records subscriber fan-out in registration order", async ({
	page,
}) => {
	await page.goto("/event-bus");
	await page.getByRole("button", { name: "Shape has changed" }).click();

	await completeCurrentAction(page, 4);

	const entries = eventHistory(page).getByRole("listitem");
	await expect(entries).toHaveCount(4);
	await expect(entries.nth(2)).toContainText(
		"WhenShapeHasChangedDoSomething received",
	);
	await expect(entries.nth(3)).toContainText(
		"WhenShapeHasChangedDoSomethingElse received",
	);
});
