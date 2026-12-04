import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { createEventBusCoffeeShopGraph } from "../coffee-shop-event-bus/eventBusScenario.ts";
import { adaptCoffeeShopFacts } from "../coffee-shop-transaction-script/coffeeShopAdapter.ts";
import { describeResult } from "../coffee-shop-transaction-script/coffeeShopResult.ts";
import type { CoffeeShopGraph } from "../coffee-shop-transaction-script/types.ts";
import {
	captureProjectionSnapshot,
	createProjectionCoffeeShopGraph,
} from "./projectionScenario.ts";
import { projectProjectionScene } from "./projectionSceneState.ts";
import { readModelNames } from "./types.ts";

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

async function recordMarkReady() {
	const facts: CoffeeShopFact[] = [];
	const graph = createProjectionCoffeeShopGraph((fact) => facts.push(fact));
	const initialSnapshot = captureProjectionSnapshot(graph);
	await graph.barista.markReady("order-2");
	const events = adaptCoffeeShopFacts(facts, {
		actionId: "action-0",
		firstSequence: 0,
		startTime: 0,
	});
	return { initialSnapshot, timeline: createTimeline(events), actionCount: 1 };
}

describe("coffee shop projection", () => {
	it.each(orderIds)("answers like the previous stage for %s", async (id) => {
		const previousStage = createEventBusCoffeeShopGraph(() => {});
		const currentStage = createProjectionCoffeeShopGraph(() => {});

		expect(await runStage(currentStage, id)).toEqual(
			await runStage(previousStage, id),
		);
	});

	it("reads only from the read models", async () => {
		const facts: CoffeeShopFact[] = [];
		const { pickupCounter, pickupScreen } = createProjectionCoffeeShopGraph(
			(fact) => facts.push(fact),
		);

		await pickupCounter.getOrder("order-1");
		await pickupScreen.getPickupScreen();

		const tableNames = facts.flatMap((fact) =>
			fact.kind === "ReadModelRead" ? [fact.tableName] : [],
		);
		const kinds = facts.map((fact) => fact.kind);
		expect(tableNames).toEqual([
			readModelNames.orderStatus,
			readModelNames.pickupScreen,
		]);
		expect(kinds).not.toContain("OrderRead");
		expect(kinds).not.toContain("CustomersFound");
	});

	it("updates the read models after the commit", async () => {
		const recording = await recordMarkReady();
		const { events } = recording.timeline;
		const commit = events.findIndex(
			({ kind }) => kind === "TransactionCommitted",
		);
		const readStatuses = (cursor: number) => {
			const scene = projectProjectionScene(recording, cursor);
			const row = scene.readModelRows[readModelNames.orderStatus]?.[1];
			return { written: scene.orders[1]?.status, read: row?.value };
		};

		const updated = { written: "ready", read: "ready" };
		const outdated = { written: "ready", read: "preparing" };
		expect(readStatuses(events.length)).toEqual(updated);
		expect(readStatuses(commit + 1)).toEqual(outdated);
	});
});
