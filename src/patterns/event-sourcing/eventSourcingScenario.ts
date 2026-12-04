import { ColorHasChanged } from "../../domain/event-bus/ColorHasChanged.ts";
import { ChangeColorClient } from "../../domain/event-sourcing/ChangeColorClient.ts";
import { EventSourcedItemRepository } from "../../domain/event-sourcing/EventSourcedItemRepository.ts";
import { ItemCreated } from "../../domain/event-sourcing/ItemCreated.ts";
import { ItemEventStore } from "../../domain/event-sourcing/ItemEventStore.ts";
import { ReadItemClient } from "../../domain/event-sourcing/ReadItemClient.ts";
import type {
	EventSourcingFactObserver,
	ItemEvent,
} from "../../domain/event-sourcing/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { PatternAction } from "../types.ts";
import { NO_RESULT } from "./describeItem.ts";
import {
	type EventSourcingGraph,
	type EventSourcingSnapshot,
	eventSourcingComponentIds,
} from "./types.ts";

const seedEvents: readonly ItemEvent[] = [
	new ItemCreated("item-1", "square", "teal"),
	new ItemCreated("item-2", "triangle", "indigo"),
	new ItemCreated("item-3", "circle", "rose"),
	new ColorHasChanged("item-1", "sky"),
];

export function createEventSourcingGraph(
	observe: EventSourcingFactObserver,
): EventSourcingGraph {
	const store = new ItemEventStore(seedEvents, observe);
	const items = new EventSourcedItemRepository(store, observe);

	return {
		changeClient: new ChangeColorClient(items, observe),
		readClient: new ReadItemClient(items, observe),
		store,
		components: [
			{
				id: eventSourcingComponentIds.changeClient,
				type: "ChangeColorClient",
				size: { width: 180, height: 130 },
			},
			{
				id: eventSourcingComponentIds.readClient,
				type: "ReadItemClient",
				size: { width: 180, height: 180 },
			},
			{
				id: eventSourcingComponentIds.repository,
				type: "Repository",
				size: { width: 160, height: 43 },
			},
			{
				id: eventSourcingComponentIds.store,
				type: "EventStore",
				size: { width: 520, height: 140 },
			},
		],
		edges: [
			{
				id: "change-client-to-repository",
				source: eventSourcingComponentIds.changeClient,
				target: eventSourcingComponentIds.repository,
			},
			{
				id: "read-client-to-repository",
				source: eventSourcingComponentIds.readClient,
				target: eventSourcingComponentIds.repository,
			},
			{
				id: "repository-to-store",
				source: eventSourcingComponentIds.repository,
				target: eventSourcingComponentIds.store,
			},
		],
	};
}

export const eventSourcingActions = {
	changeColor: (
		id: ItemId,
		color: Color,
	): PatternAction<EventSourcingGraph> => ({
		execute: ({ changeClient }) => changeClient.changeColor(id, color),
	}),
	readItem: (
		id: ItemId,
		lastPosition?: number,
	): PatternAction<EventSourcingGraph> => ({
		execute: async ({ readClient }) => {
			await readClient.readItem(id, lastPosition);
		},
	}),
};

export function captureEventSourcingSnapshot({
	store,
}: EventSourcingGraph): EventSourcingSnapshot {
	return { events: store.captureEvents(), lastResult: NO_RESULT };
}
