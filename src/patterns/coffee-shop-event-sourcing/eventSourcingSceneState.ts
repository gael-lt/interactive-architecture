import type { OrderDetails } from "../../domain/coffee-shop-domain-model/Order.ts";
import type { OrderEvent } from "../../domain/coffee-shop-event-bus/OrderEvent.ts";
import { replayOrder } from "../../domain/coffee-shop-event-sourcing/replayOrder.ts";
import type { OrderRow } from "../../domain/coffee-shop-transaction-script/Order.ts";
import type { PatternRecording } from "../../simulation/types.ts";
import { projectProjectionScene } from "../coffee-shop-projection/projectionSceneState.ts";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type {
	EventSourcingSceneState,
	EventSourcingSnapshot,
} from "./types.ts";

export function projectEventSourcingScene(
	recording: PatternRecording<CoffeeShopEvent, EventSourcingSnapshot>,
	cursor: number,
): EventSourcingSceneState {
	const scene = projectProjectionScene(recording, cursor);
	const { events } = recording.initialSnapshot;
	const currentEvents = scene.history.reduce(applyEvent, events);
	return {
		...scene,
		events: currentEvents,
		orders: replayOrders(currentEvents),
	};
}

function replayOrders(events: readonly OrderEvent[]): readonly OrderRow[] {
	const orderIds = new Set(events.map((event) => event.orderId));
	return [...orderIds].flatMap((id) => {
		const details = replayOrder(events.filter((event) => event.orderId === id));
		return details ? [toOrderRow(details)] : [];
	});
}

function toOrderRow({ orderId, ...details }: OrderDetails): OrderRow {
	return { id: orderId, ...details };
}

function applyEvent(
	events: readonly OrderEvent[],
	{ payload: fact }: CoffeeShopEvent,
): readonly OrderEvent[] {
	switch (fact.kind) {
		case "EventsAppended":
			return [...events, ...fact.events];
		case "TransactionRolledBack":
			return fact.events ?? events;
		default:
			return events;
	}
}
