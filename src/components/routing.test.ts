import { describe, expect, it } from "vitest";
import {
	defaultPatternPath,
	findPatternByPath,
	patternRegistry,
} from "../patterns/registry.ts";

describe("pattern registry routing", () => {
	it("preserves every public pattern URL", () => {
		expect(patternRegistry.map((pattern) => pattern.path)).toEqual([
			"/journey/transaction-script",
			"/journey/domain-model",
			"/journey/repository",
			"/journey/command-bus",
			"/journey/bus-middleware",
			"/transaction-script",
			"/domain-model",
			"/repository",
			"/command-bus",
			"/bus-middleware",
			"/event-bus",
			"/query-bus",
		]);
	});

	it("uses Command Bus as the default route", () => {
		expect(defaultPatternPath).toBe("/command-bus");
	});

	it("resolves navigation titles from the same registry", () => {
		expect(findPatternByPath("/event-bus")?.title).toBe("Event Bus");
		expect(findPatternByPath("/unknown")).toBeUndefined();
	});
});
