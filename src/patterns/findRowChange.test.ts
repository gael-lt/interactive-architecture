import { describe, expect, it } from "vitest";
import { findRowChange } from "./findRowChange.ts";

describe("findRowChange", () => {
	const previousRows = [{ id: "order-1", drinks: ["latte"] }];

	it("finds an added row", () => {
		const row = { id: "order-2", drinks: ["latte"] };
		expect(findRowChange(row, previousRows)).toBe("added");
	});

	it("finds an updated row", () => {
		const row = { id: "order-1", drinks: ["espresso"] };
		expect(findRowChange(row, previousRows)).toBe("updated");
	});

	it("ignores a row saved with the same values", () => {
		const row = { id: "order-1", drinks: ["latte"] };
		expect(findRowChange(row, previousRows)).toBeUndefined();
	});

	it("finds no change without previous rows", () => {
		expect(findRowChange({ id: "order-1" }, undefined)).toBeUndefined();
	});
});
