import { describe, expect, it } from "vitest";
import { findRevealViewport } from "./revealViewport.ts";

const pane = { width: 1000, height: 600 };
const viewport = { x: 0, y: 0, zoom: 1 };
const minimumZoom = 0.2;

describe("findRevealViewport", () => {
	it("keeps the viewport when every active component is visible", () => {
		const bounds = { x: 0, y: 0, width: 1000, height: 600 };

		expect(
			findRevealViewport({ bounds, viewport, pane, minimumZoom }),
		).toBeUndefined();
	});

	it("moves only as far as needed along the hidden axis", () => {
		const bounds = { x: 900, y: 200, width: 200, height: 100 };

		expect(findRevealViewport({ bounds, viewport, pane, minimumZoom })).toEqual(
			{ x: -124, y: 0, zoom: 1 },
		);
	});

	it("leaves room for the explanation when moving vertically", () => {
		const bounds = { x: 100, y: 550, width: 200, height: 100 };

		expect(findRevealViewport({ bounds, viewport, pane, minimumZoom })).toEqual(
			{ x: 0, y: -230, zoom: 1 },
		);
	});

	it("zooms out when the active components cannot fit together", () => {
		const bounds = { x: 0, y: 0, width: 1808, height: 100 };

		expect(findRevealViewport({ bounds, viewport, pane, minimumZoom })).toEqual(
			{ x: 72, y: 150, zoom: 0.5 },
		);
	});

	it("never zooms out past the minimum zoom", () => {
		const bounds = { x: 0, y: 0, width: 100_000, height: 100 };

		expect(
			findRevealViewport({ bounds, viewport, pane, minimumZoom })?.zoom,
		).toBe(minimumZoom);
	});
});
