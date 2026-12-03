import { describe, expect, it } from "vitest";
import type { QueryBusFact } from "../../domain/query-bus/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { adaptQueryBusFacts } from "./queryBusAdapter.ts";
import { createQueryBusGraph, queryBusActions } from "./queryBusScenario.ts";
import { projectQueryBusScene } from "./queryBusSceneState.ts";
import { queryBusComponentIds } from "./types.ts";

async function recordColorAction() {
	const facts: QueryBusFact[] = [];
	const graph = createQueryBusGraph((fact) => facts.push(fact));
	await queryBusActions.getColor.execute(graph);
	const events = adaptQueryBusFacts(facts, {
		actionId: "action-0",
		firstSequence: 0,
		startTime: 0,
	});
	return { events, timeline: createTimeline(events) };
}

describe("queryBusAdapter", () => {
	it("records the complete request and return path", async () => {
		const { events, timeline } = await recordColorAction();

		expect(events.map((event) => event.kind)).toEqual([
			"QueryDispatched",
			"QueryReceived",
			"HandlerSelected",
			"QueryRouted",
			"QueryAnswered",
			"QueryResultReturned",
			"QueryResultReceived",
		]);
		expect(events.map((event) => event.id)).toEqual([
			"action-0.0.QueryDispatched",
			"action-0.1.QueryReceived",
			"action-0.2.HandlerSelected",
			"action-0.3.QueryRouted",
			"action-0.4.QueryAnswered",
			"action-0.5.QueryResultReturned",
			"action-0.6.QueryResultReceived",
		]);
		expect(events.map((event) => event.time)).toEqual([
			0, 500, 1000, 1500, 2000, 2500, 3000,
		]);
		expect(events[4]?.subjectIds).toEqual([
			queryBusComponentIds.colorHandler,
			queryBusComponentIds.bus,
		]);
		expect(events[4]?.causedBy).toBe(events[3]?.id);
		expect(timeline.end).toBe(3500);
	});

	it("reveals the result only at client receipt and supports backward seeks", async () => {
		const { timeline } = await recordColorAction();
		const recording = {
			initialSnapshot: { lastResult: null },
			timeline,
			actionCount: 1,
		};

		const initial = projectQueryBusScene(recording, 0);
		const returned = projectQueryBusScene(recording, 6);
		const received = projectQueryBusScene(recording, 7);
		const backToReturned = projectQueryBusScene(recording, 6);

		expect(initial.lastResult).toBeNull();
		expect(returned.lastResult).toBeNull();
		expect(received.lastResult).toEqual({ label: "color", value: "emerald" });
		expect(backToReturned).toEqual(returned);
	});
});
