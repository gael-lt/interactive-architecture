import { expect, test } from "@playwright/test";
import { completeCurrentAction } from "./playback.ts";

test("Bus middleware logs every command", async ({ page }) => {
	await page.goto("/bus-middleware");

	const changeShape = page.getByRole("button", { name: "Change shape" });
	await changeShape.click();
	await completeCurrentAction(page, 11);
	await expect(changeShape).toBeEnabled();

	await page.getByRole("button", { name: "Change color" }).click();
	await completeCurrentAction(page, 11);
});
