import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createQueryBusCoffeeShopGraph } from "../coffee-shop-query-bus/queryBusScenario.ts";
import { runEveryUseCase } from "../coffee-shop-transaction-script/runEveryUseCase.ts";
import {
	type CoffeeShopGraph,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import { createEventBusCoffeeShopGraph } from "./eventBusScenario.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

async function record(run: (graph: CoffeeShopGraph) => Promise<unknown>) {
	const facts: CoffeeShopFact[] = [];
	await run(createEventBusCoffeeShopGraph((fact) => facts.push(fact)));
	return facts;
}

function findPublishedTypes(facts: readonly CoffeeShopFact[]) {
	return facts.flatMap((fact) =>
		fact.kind === "EventPublished" ? [fact.event.type] : [],
	);
}

describe("coffee shop event bus", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createQueryBusCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createEventBusCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it("notifies the customer once, after the commit", async () => {
		const facts = await record(({ barista }) => barista.markReady("order-2"));
		const kinds = facts.map((fact) => fact.kind);

		expect(kinds.filter((kind) => kind === "CustomerNotified")).toHaveLength(1);
		expect(kinds.indexOf("CustomerNotified")).toBeGreaterThan(
			kinds.indexOf("TransactionCommitted"),
		);
	});

	it("publishes one event for every change", async () => {
		const facts = await record(
			async ({ orderCounter, barista, pickupCounter }) => {
				await orderCounter.placeOrder("Alan", ["latte"]);
				await barista.startPreparing("order-4");
				await barista.markReady("order-4");
				await pickupCounter.pickUp("order-4");
			},
		);

		expect(findPublishedTypes(facts)).toEqual([
			"OrderPlaced",
			"PreparationStarted",
			"OrderMarkedReady",
			"OrderPickedUp",
		]);
	});

	it("publishes nothing when a command is refused", async () => {
		const facts = await record(({ pickupCounter }) =>
			pickupCounter.pickUp("order-1"),
		);

		expect(findPublishedTypes(facts)).toEqual([]);
	});

	it("leaves the notifier to its subscriber", () => {
		const { edges } = createEventBusCoffeeShopGraph(() => {});

		const sources = edges
			.filter((edge) => edge.target === coffeeShopComponentIds.notifier)
			.map((edge) => edge.source);

		expect(sources).toEqual([coffeeShopComponentIds.notifyCustomer]);
	});
});
