import type { OrderEvent } from "../../domain/coffee-shop-event-bus/OrderEvent.ts";
import type { OrderEventTable } from "../../domain/coffee-shop-event-sourcing/OrderEventTable.ts";
import type {
	ProjectionGraph,
	ProjectionSceneState,
	ProjectionSnapshot,
} from "../coffee-shop-projection/types.ts";

export interface EventSourcingGraph extends ProjectionGraph {
	readonly eventTable: OrderEventTable;
}

export interface EventSourcingSnapshot extends ProjectionSnapshot {
	readonly events: readonly OrderEvent[];
}

export type EventSourcingSceneState = ProjectionSceneState &
	EventSourcingSnapshot;
