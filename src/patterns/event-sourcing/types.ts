import type { ChangeColorClient } from "../../domain/event-sourcing/ChangeColorClient.ts";
import type { ItemEventStore } from "../../domain/event-sourcing/ItemEventStore.ts";
import type { ReadItemClient } from "../../domain/event-sourcing/ReadItemClient.ts";
import type {
	EventSourcingFact,
	ItemEvent,
} from "../../domain/event-sourcing/types.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const eventSourcingComponentIds = {
	changeClient: "ChangeColorClient",
	readClient: "ReadItemClient",
	repository: "ItemRepository",
	store: "ItemEventStore",
} as const;

export type EventSourcingEvent = SemanticEvent<
	EventSourcingFact["kind"],
	EventSourcingFact
>;

export interface EventSourcingSnapshot {
	readonly events: readonly ItemEvent[];
	readonly lastResult: string;
}

export type EventSourcingSceneState = PatternSceneState<EventSourcingEvent> &
	EventSourcingSnapshot;

export interface EventSourcingGraph extends PatternGraph {
	readonly changeClient: ChangeColorClient;
	readonly readClient: ReadItemClient;
	readonly store: ItemEventStore;
}
