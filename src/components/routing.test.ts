import { describe, expect, it } from "vitest";
import {
	findPatternByPath,
	findPatternsByTrack,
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
			"/journey/query-bus",
			"/journey/event-bus",
			"/journey/projection",
			"/journey/event-sourcing",
			"/transaction-script",
			"/domain-model",
			"/repository",
			"/command-bus",
			"/bus-middleware",
			"/query-bus",
			"/event-bus",
			"/projection",
			"/event-sourcing",
		]);
	});

	it("starts the journey with Transaction Script", () => {
		expect(findPatternsByTrack("journey")[0].path).toBe(
			"/journey/transaction-script",
		);
	});

	it("resolves navigation titles from the same registry", () => {
		expect(findPatternByPath("/event-bus")?.title).toBe("Event Bus");
		expect(findPatternByPath("/unknown")).toBeUndefined();
	});
});
