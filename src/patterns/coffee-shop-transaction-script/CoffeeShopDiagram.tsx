import type {
	CustomerName,
	Drink,
	OrderId,
} from "../../domain/coffee-shop-transaction-script/Order.ts";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { coffeeShopIntro } from "./CoffeeShopIntro.tsx";
import { ControllerNode } from "./ControllerNode.tsx";
import { CustomerNotifierNode } from "./CustomerNotifierNode.tsx";
import {
	coffeeShopActions,
	coffeeShopDefinition,
	getCoffeeShopExplanation,
} from "./index.ts";
import { OrderCounterNode } from "./OrderCounterNode.tsx";
import { OrderDatabaseNode } from "./OrderDatabaseNode.tsx";
import { OrderDeskNode } from "./OrderDeskNode.tsx";
import { PickupScreenNode } from "./PickupScreenNode.tsx";
import { statusChecks } from "./statusChecks.ts";
import {
	type CoffeeShopEvent,
	type CoffeeShopGraph,
	type CoffeeShopSceneState,
	type CoffeeShopSnapshot,
	coffeeShopComponentIds,
} from "./types.ts";

const nodeTypes = {
	OrderCounter: OrderCounterNode,
	OrderDesk: OrderDeskNode,
	PickupScreen: PickupScreenNode,
	Controller: ControllerNode,
	CustomerNotifier: CustomerNotifierNode,
	OrderDatabase: OrderDatabaseNode,
};

const config: PatternConfig<
	CoffeeShopGraph,
	CoffeeShopFact,
	CoffeeShopEvent,
	CoffeeShopSnapshot,
	CoffeeShopSceneState
> = {
	definition: coffeeShopDefinition,
	nodeTypes,
	intro: coffeeShopIntro,
	getExplanation: getCoffeeShopExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const { lastResult, orders } = sceneState;
		const clientData = {
			disabled: !canStartAction,
			result: lastResult?.clientId === componentId ? lastResult.result : null,
		};
		const orderIds = orders.map((order) => order.id);

		switch (componentId) {
			case coffeeShopComponentIds.orderCounter:
				return {
					...clientData,
					onPlaceOrder: (
						customerName: CustomerName,
						drinks: readonly Drink[],
					) => startAction(coffeeShopActions.placeOrder(customerName, drinks)),
				};
			case coffeeShopComponentIds.barista:
				return {
					...clientData,
					orderIds,
					actions: [
						{
							label: "Start preparing",
							run: (id: OrderId) =>
								startAction(coffeeShopActions.startPreparing(id)),
						},
						{
							label: "Mark ready",
							run: (id: OrderId) =>
								startAction(coffeeShopActions.markReady(id)),
						},
					],
				};
			case coffeeShopComponentIds.pickupCounter:
				return {
					...clientData,
					orderIds,
					actions: [
						{
							label: "Pick up",
							run: (id: OrderId) => startAction(coffeeShopActions.pickUp(id)),
						},
						{
							label: "Get order",
							run: (id: OrderId) => startAction(coffeeShopActions.getOrder(id)),
						},
					],
				};
			case coffeeShopComponentIds.pickupScreen:
				return {
					...clientData,
					onRefresh: () => startAction(coffeeShopActions.getPickupScreen()),
				};
			case coffeeShopComponentIds.notifier:
				return { lastNotification: sceneState.lastNotification };
			case coffeeShopComponentIds.database:
				return { orders };
			default:
				return { statusCheck: statusChecks[componentId] };
		}
	},
};

export function CoffeeShopDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
