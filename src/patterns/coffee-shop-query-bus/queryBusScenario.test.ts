import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createBusMiddlewareCoffeeShopGraph } from "../coffee-shop-bus-middleware/busMiddlewareScenario.ts";
import { runEveryUseCase } from "../coffee-shop-transaction-script/runEveryUseCase.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import {
	createQueryBusCoffeeShopGraph,
	queryControllerIds,
} from "./queryBusScenario.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

describe("coffee shop query bus", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createBusMiddlewareCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createQueryBusCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it.each(queryControllerIds)("connects %s to the query bus only", (id) => {
		const { edges } = createQueryBusCoffeeShopGraph(() => {});

		const targets = edges
			.filter((edge) => edge.source === id)
			.map((edge) => edge.target);

		expect(targets).toEqual([coffeeShopComponentIds.queryBus]);
	});

	it("logs reads without opening a transaction", async () => {
		const facts: CoffeeShopFact[] = [];
		const { pickupCounter, pickupScreen } = createQueryBusCoffeeShopGraph(
			(fact) => facts.push(fact),
		);

		await pickupCounter.getOrder("order-1");
		await pickupScreen.getPickupScreen();

		const logs = facts.flatMap((fact) =>
			fact.kind === "QueryMiddlewareContinued" ? [fact.logEntry] : [],
		);
		expect(logs).toEqual(["GetOrder asked", "GetPickupScreen asked"]);
		expect(facts.map((fact) => fact.kind)).not.toContain("TransactionStarted");
	});
});
