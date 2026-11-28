import type { EventBus } from "../../domain/event-bus/EventBus.ts";
import type { EventBusClient } from "../../domain/event-bus/EventBusClient.ts";
import type { EventBusFact } from "../../domain/event-bus/types.ts";
import type { WhenColorHasChangedDoSomething } from "../../domain/event-bus/WhenColorHasChangedDoSomething.ts";
import type { WhenShapeHasChangedDoSomething } from "../../domain/event-bus/WhenShapeHasChangedDoSomething.ts";
import type { WhenShapeHasChangedDoSomethingElse } from "../../domain/event-bus/WhenShapeHasChangedDoSomethingElse.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const eventBusComponentIds = {
	client: "event-bus-client",
	bus: "event-bus",
	shapeSubscriber: "when-shape-has-changed-do-something",
	secondShapeSubscriber: "when-shape-has-changed-do-something-else",
	colorSubscriber: "when-color-has-changed-do-something",
} as const;

export type EventBusEvent = SemanticEvent<EventBusFact["kind"], EventBusFact>;

export interface EventBusSnapshot {
	readonly completedSubscriberIds: readonly string[];
}

export type EventBusSceneState = PatternSceneState<EventBusEvent> &
	EventBusSnapshot;

export interface EventBusGraph extends PatternGraph {
	readonly client: EventBusClient;
	readonly bus: EventBus;
	readonly shapeSubscriber: WhenShapeHasChangedDoSomething;
	readonly secondShapeSubscriber: WhenShapeHasChangedDoSomethingElse;
	readonly colorSubscriber: WhenColorHasChangedDoSomething;
}
