import { expect, test } from "@playwright/test";

test("Landing page explains the scenario and leads to the journey", async ({
	page,
}) => {
	await page.goto("/");

	const board = page.getByRole("region", {
		name: "Event storming of the coffee shop",
	});
	await expect(board.getByText("Order marked ready")).toBeVisible();
	await expect(board.locator(".react-flow__edge-path")).toHaveCount(2);
	await expect(
		page.getByRole("heading", {
			name: "This is one interpretation, not the only one",
		}),
	).toBeVisible();

	await page.getByRole("link", { name: "Start the journey" }).click();
	await expect(page).toHaveURL("/journey/transaction-script");

	await page.getByRole("link", { name: "Home" }).click();
	await expect(page).toHaveURL("/");
});

test("The page scrolls while the pointer is over the event storming", async ({
	page,
}) => {
	await page.goto("/");
	const board = page.getByRole("region", {
		name: "Event storming of the coffee shop",
	});
	await board.hover({ position: { x: 300, y: 60 } });
	const before = await board.boundingBox();
	await page.mouse.wheel(0, 200);

	await expect
		.poll(async () => (await board.boundingBox())?.y)
		.toBeLessThan(before?.y ?? 0);
});

test("Unknown addresses lead to the landing page", async ({ page }) => {
	await page.goto("/unknown");
	await expect(page).toHaveURL("/");
});
