import { connect } from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import type { PatternEdgeDescriptor } from "../types.ts";

export function routeThroughBus(
	edges: readonly PatternEdgeDescriptor[],
	busId: string,
	handlerIdByControllerId: ReadonlyMap<string, string>,
): readonly PatternEdgeDescriptor[] {
	const moveToHandler = (edge: PatternEdgeDescriptor) => {
		const handlerId = handlerIdByControllerId.get(edge.source);
		return handlerId ? connect(handlerId, edge.target) : edge;
	};

	return [
		...Array.from(handlerIdByControllerId.keys(), (id) => connect(id, busId)),
		...Array.from(handlerIdByControllerId.values(), (id) => connect(busId, id)),
		...edges.map(moveToHandler),
	];
}
