import { describe, expect, it } from "vitest";
import type { EventBusFact } from "../../domain/event-bus/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { adaptEventBusFacts } from "./eventBusAdapter.ts";
import { createEventBusGraph, eventBusActions } from "./eventBusScenario.ts";
import { projectEventBusScene } from "./eventBusSceneState.ts";
import { eventBusComponentIds } from "./types.ts";

async function recordShapeAction() {
	const facts: EventBusFact[] = [];
	const graph = createEventBusGraph((fact) => facts.push(fact));
	await eventBusActions.shapeHasChanged.execute(graph);
	const events = adaptEventBusFacts(facts, {
		actionId: "action-0",
		firstSequence: 0,
		startTime: 0,
	});
	return { events, timeline: createTimeline(events) };
}

describe("eventBusAdapter", () => {
	it("records publication and ordered fan-out as stable semantic events", async () => {
		const { events, timeline } = await recordShapeAction();

		expect(events.map((event) => event.kind)).toEqual([
			"EventPublished",
			"EventReceived",
			"SubscribersSelected",
			"EventBroadcast",
			"SubscriberDelivered",
			"SubscriberDelivered",
			"PublicationReturned",
			"PublicationCompleted",
		]);
		expect(events.map((event) => event.id)).toEqual([
			"action-0.0.EventPublished",
			"action-0.1.EventReceived",
			"action-0.2.SubscribersSelected",
			"action-0.3.EventBroadcast",
			"action-0.4.SubscriberDelivered",
			"action-0.5.SubscriberDelivered",
			"action-0.6.PublicationReturned",
			"action-0.7.PublicationCompleted",
		]);
		expect(events.map((event) => event.time)).toEqual([
			0, 500, 1000, 1500, 2000, 2500, 3000, 3500,
		]);
		expect(events[3]?.subjectIds).toEqual([
			eventBusComponentIds.bus,
			eventBusComponentIds.shapeSubscriber,
			eventBusComponentIds.secondShapeSubscriber,
		]);
		expect(events[2]?.causedBy).toBe(events[1]?.id);
		expect(timeline.end).toBe(4000);
	});

	it("projects identical state when moving forward and backward", async () => {
		const { timeline } = await recordShapeAction();
		const recording = {
			initialSnapshot: { completedSubscriberIds: [] },
			timeline,
			actionCount: 1,
		};

		const initial = projectEventBusScene(recording, 0);
		const broadcast = projectEventBusScene(recording, 4);
		const completed = projectEventBusScene(recording, 8);
		const backToBroadcast = projectEventBusScene(recording, 4);

		expect(initial.history).toEqual([]);
		expect(broadcast.currentEvent?.kind).toBe("EventBroadcast");
		expect(completed.completedSubscriberIds).toEqual([
			eventBusComponentIds.shapeSubscriber,
			eventBusComponentIds.secondShapeSubscriber,
		]);
		expect(backToBroadcast).toEqual(broadcast);
	});
});
