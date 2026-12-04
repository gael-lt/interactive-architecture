import type { OrderRow } from "../../domain/coffee-shop-transaction-script/Order.ts";
import type { PatternRecording } from "../../simulation/types.ts";
import type {
	CoffeeShopEvent,
	CoffeeShopSceneState,
	CoffeeShopSnapshot,
} from "./types.ts";

export function projectCoffeeShopScene(
	recording: PatternRecording<CoffeeShopEvent, CoffeeShopSnapshot>,
	cursor: number,
): CoffeeShopSceneState {
	const initialState: CoffeeShopSceneState = {
		...recording.initialSnapshot,
		history: [],
		activeComponentIds: [],
	};
	return recording.timeline.events
		.slice(0, Math.max(0, cursor))
		.reduce(applyEvent, initialState);
}

function applyEvent(
	state: CoffeeShopSceneState,
	event: CoffeeShopEvent,
): CoffeeShopSceneState {
	return {
		...state,
		...projectFact(state, event),
		currentEvent: event,
		history: [...state.history, event],
		activeComponentIds: event.subjectIds,
	};
}

function projectFact(
	state: CoffeeShopSnapshot,
	{ payload }: CoffeeShopEvent,
): Partial<CoffeeShopSnapshot> {
	switch (payload.kind) {
		case "RequestSent":
			return { lastResult: null, lastNotification: null };
		case "OrderSaved":
			return { orders: saveOrder(state.orders, payload.order) };
		case "TransactionRolledBack":
			return { orders: payload.orders ?? state.orders };
		case "CustomerNotified":
			return {
				lastNotification: `${payload.customerName}: ${payload.orderId} is ready`,
			};
		case "ResponseReceived":
			return {
				lastResult: { clientId: payload.clientId, result: payload.result },
			};
		default:
			return {};
	}
}

function saveOrder(
	orders: readonly OrderRow[],
	savedOrder: OrderRow,
): readonly OrderRow[] {
	const rows = new Map(orders.map((order) => [order.id, order]));
	return [...rows.set(savedOrder.id, savedOrder).values()];
}
