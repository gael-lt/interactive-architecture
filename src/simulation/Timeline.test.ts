import { describe, expect, it } from "vitest";
import {
	createTimeline,
	findCursorAtTime,
	getNextStep,
	getPreviousStep,
} from "./Timeline.ts";
import type { SemanticEvent } from "./types.ts";

function event(
	id: string,
	sequence: number,
	time: number,
	duration = 100,
): SemanticEvent {
	return {
		id,
		sequence,
		time,
		duration,
		kind: "Fact",
		subjectIds: ["component"],
		payload: {},
		explanationId: "fact",
	};
}

describe("Timeline", () => {
	it("orders events by logical time and then stable sequence", () => {
		const timeline = createTimeline([
			event("later", 2, 200),
			event("simultaneous-b", 1, 100),
			event("simultaneous-a", 0, 100),
		]);

		expect(timeline.events.map((item) => item.id)).toEqual([
			"simultaneous-a",
			"simultaneous-b",
			"later",
		]);
		expect(timeline.end).toBe(300);
	});

	it("steps all simultaneous events atomically", () => {
		const timeline = createTimeline([
			event("a", 0, 0),
			event("b", 1, 0),
			event("c", 2, 100),
		]);

		const firstStep = getNextStep(timeline, 0);

		expect(firstStep?.events.map((item) => item.id)).toEqual(["a", "b"]);
		expect(firstStep?.nextCursor).toBe(2);
		expect(getNextStep(timeline, firstStep?.nextCursor ?? 0)?.time).toBe(100);
	});

	it("steps back over simultaneous events atomically", () => {
		const timeline = createTimeline([
			event("a", 0, 0),
			event("b", 1, 0),
			event("c", 2, 100),
			event("d", 3, 100),
			event("e", 4, 200),
		]);

		expect(getPreviousStep(timeline, 5)?.nextCursor).toBe(4);
		expect(getPreviousStep(timeline, 4)?.nextCursor).toBe(2);
		expect(getPreviousStep(timeline, 2)).toBeUndefined();
		expect(getPreviousStep(timeline, 0)).toBeUndefined();
		expect(getPreviousStep(timeline, 4, 2)).toBeUndefined();
	});

	it("finds cursors for forward and backward seeks", () => {
		const timeline = createTimeline([
			event("a", 0, 0),
			event("b", 1, 100),
			event("c", 2, 200),
		]);

		expect(findCursorAtTime(timeline, 0)).toBe(1);
		expect(findCursorAtTime(timeline, 150)).toBe(2);
		expect(findCursorAtTime(timeline, 300)).toBe(3);
	});

	it("rejects duplicate IDs, duplicate sequences, and invalid timing", () => {
		expect(() =>
			createTimeline([event("a", 0, 0), event("a", 1, 100)]),
		).toThrow("Duplicate semantic event ID");
		expect(() =>
			createTimeline([event("a", 0, 0), event("b", 0, 100)]),
		).toThrow("Duplicate semantic event sequence");
		expect(() => createTimeline([event("a", 0, -1)])).toThrow(
			"Invalid logical time",
		);
		expect(() => createTimeline([event("a", 0, 0, -1)])).toThrow(
			"Invalid duration",
		);
	});
});
