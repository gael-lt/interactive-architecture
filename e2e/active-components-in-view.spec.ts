import { expect, type Page, test } from "@playwright/test";
import { currentExplanation } from "./playback.ts";

const CLOSE_ZOOM_STEPS = 4;
const ZOOM_WHEEL_DELTA = -120;

function readViewportStyle(page: Page) {
	return page.locator(".react-flow__viewport").getAttribute("style");
}

async function zoomInOn(page: Page, buttonName: string) {
	await page.getByRole("button", { name: buttonName, exact: true }).hover();
	for (let step = 0; step < CLOSE_ZOOM_STEPS; step += 1) {
		await page.mouse.wheel(0, ZOOM_WHEEL_DELTA);
	}
}

async function expectActiveComponentsInView(page: Page) {
	const active = page.locator('.react-flow__node[class*="activeNode"]');
	await expect(active).not.toHaveCount(0);
	for (const component of await active.all()) {
		await expect(component).toBeInViewport({ ratio: 0.99 });
	}
}

test("The camera follows active components outside the view", async ({
	page,
}) => {
	await page.goto("/journey/bus-middleware");
	await zoomInOn(page, "Pick up");
	const before = await readViewportStyle(page);
	await page.getByRole("button", { name: "Pick up", exact: true }).click();

	const tooltip = currentExplanation(page);
	const next = tooltip.getByRole("button", { name: "Next →" });
	await expectActiveComponentsInView(page);
	while ((await next.count()) > 0) {
		await next.click();
		await expectActiveComponentsInView(page);
	}

	expect(await readViewportStyle(page)).not.toBe(before);
});

test("The camera stays still while active components are visible", async ({
	page,
}) => {
	await page.goto("/journey/bus-middleware");
	const pickUp = page.getByRole("button", { name: "Pick up", exact: true });
	await pickUp.hover();
	const before = await readViewportStyle(page);
	await pickUp.click();

	const next = currentExplanation(page).getByRole("button", { name: "Next →" });
	while ((await next.count()) > 0) {
		await next.click();
	}

	expect(await readViewportStyle(page)).toBe(before);
});
