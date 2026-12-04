import { expect, test } from "@playwright/test";

test("The menu switches track and keeps the same pattern", async ({ page }) => {
	await page.goto("/journey/event-bus");
	const menu = page.getByRole("navigation", { name: "Main" });

	await menu.getByRole("link", { name: "Patterns" }).click();
	await expect(page).toHaveURL("/event-bus");
	await expect(menu.locator("[aria-current=page]")).toHaveText("Event Bus");

	await menu.getByRole("link", { name: "Journey" }).click();
	await expect(page).toHaveURL("/journey/event-bus");
});

test("The menu shows every stage on a short screen", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await page.goto("/journey/event-sourcing");
	const menu = page.getByRole("navigation", { name: "Main" });

	await expect(
		menu.getByRole("link", { name: "0. Transaction Script" }),
	).toBeInViewport({ ratio: 1 });
	await expect(menu.locator("[aria-current=page]")).toBeInViewport({
		ratio: 1,
	});
});
