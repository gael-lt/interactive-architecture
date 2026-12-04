import { describe, expect, it } from "vitest";
import { replayOrder } from "../../domain/coffee-shop-event-sourcing/replayOrder.ts";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { createProjectionCoffeeShopGraph } from "../coffee-shop-projection/projectionScenario.ts";
import { adaptCoffeeShopFacts } from "../coffee-shop-transaction-script/coffeeShopAdapter.ts";
import { describeResult } from "../coffee-shop-transaction-script/coffeeShopResult.ts";
import { seedOrders } from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import type { CoffeeShopGraph } from "../coffee-shop-transaction-script/types.ts";
import {
	captureEventSourcingSnapshot,
	createEventSourcingCoffeeShopGraph,
	seedEvents,
} from "./eventSourcingScenario.ts";
import { projectEventSourcingScene } from "./eventSourcingSceneState.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

async function runStage(graph: CoffeeShopGraph, id: string) {
	const { barista, orderCounter, pickupCounter, pickupScreen } = graph;
	const results = [
		await orderCounter.placeOrder("Margaret", ["latte"]),
		await orderCounter.placeOrder("Alan", []),
		await barista.startPreparing(id),
		await barista.markReady(id),
		await pickupCounter.pickUp("order-3"),
		await pickupCounter.getOrder(id),
		await pickupCounter.getOrder("order-4"),
		await pickupScreen.getPickupScreen(),
	];
	return results.map(describeResult);
}

describe("coffee shop event sourcing", () => {
	it.each(orderIds)("answers like the previous stage for %s", async (id) => {
		const previousStage = createProjectionCoffeeShopGraph(() => {});
		const currentStage = createEventSourcingCoffeeShopGraph(() => {});

		expect(await runStage(currentStage, id)).toEqual(
			await runStage(previousStage, id),
		);
	});

	it.each(seedOrders)("rebuilds $id from its events", ({ id, ...details }) => {
		const events = seedEvents.filter((event) => event.orderId === id);

		expect(replayOrder(events)).toEqual({ orderId: id, ...details });
	});

	it("adds an event and keeps the earlier ones", async () => {
		const facts: CoffeeShopFact[] = [];
		const graph = createEventSourcingCoffeeShopGraph((fact) =>
			facts.push(fact),
		);
		const initialSnapshot = captureEventSourcingSnapshot(graph);
		await graph.barista.markReady("order-2");
		const events = adaptCoffeeShopFacts(facts, {
			actionId: "action-0",
			firstSequence: 0,
			startTime: 0,
		});
		const recording = {
			initialSnapshot,
			timeline: createTimeline(events),
			actionCount: 1,
		};
		const listTypes = (cursor: number) =>
			projectEventSourcingScene(recording, cursor).events.map(
				(event) => event.type,
			);

		expect(projectEventSourcingScene(recording, 0).orders).toEqual(seedOrders);
		const seedTypes = seedEvents.map((event) => event.type);
		expect(listTypes(0)).toEqual(seedTypes);
		expect(listTypes(events.length)).toEqual([
			...seedTypes,
			"OrderMarkedReady",
		]);
	});

	it("keeps the events unchanged when a command is refused", async () => {
		const graph = createEventSourcingCoffeeShopGraph(() => {});

		await graph.pickupCounter.pickUp("order-1");

		expect(graph.eventTable.captureEvents()).toEqual(seedEvents);
	});
});
