import { describe, expect, it } from "vitest";
import { findSparkDirection } from "./sparkDirection.ts";

const clientToBus = { source: "client", target: "bus" };

describe("findSparkDirection", () => {
	it("runs forward when the sender is the edge source", () => {
		expect(findSparkDirection(clientToBus, ["client", "bus"])).toBe("forward");
	});

	it("runs in reverse when the sender is the edge target", () => {
		expect(findSparkDirection(clientToBus, ["bus", "client"])).toBe("reverse");
	});

	it("carries no spark when the step does not involve both ends", () => {
		expect(findSparkDirection(clientToBus, ["bus", "handler"])).toBeUndefined();
	});

	it("carries no spark between two receivers", () => {
		const busToHandler = { source: "bus", target: "handler" };
		expect(
			findSparkDirection(busToHandler, ["client", "bus", "handler"]),
		).toBeUndefined();
	});

	it("carries no spark without subjects", () => {
		expect(findSparkDirection(clientToBus, [])).toBeUndefined();
	});
});
