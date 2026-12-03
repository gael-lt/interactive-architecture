import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createCoffeeShopGraph } from "../coffee-shop-transaction-script/coffeeShopScenario.ts";
import type { CoffeeShopGraph } from "../coffee-shop-transaction-script/types.ts";
import { createDomainModelCoffeeShopGraph } from "./domainModelScenario.ts";
import { orderStatusCheck } from "./orderStatusCheck.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

async function runEveryUseCase(graph: CoffeeShopGraph, id: string) {
	const { barista, database, orderCounter, pickupCounter, pickupScreen } =
		graph;
	const results = [
		await orderCounter.placeOrder("Margaret", ["latte"]),
		await orderCounter.placeOrder("Alan", []),
		await pickupCounter.pickUp(id),
		await barista.markReady(id),
		await barista.startPreparing(id),
		await barista.markReady(id),
		await pickupScreen.getPickupScreen(),
		await pickupCounter.pickUp(id),
		await pickupCounter.pickUp(id),
		await pickupCounter.getOrder(id),
	];
	return { results, orders: database.captureOrders() };
}

describe("coffee shop domain model", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createDomainModelCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it("lets the aggregate refuse an early pickup", async () => {
		const facts: CoffeeShopFact[] = [];
		const { pickupCounter } = createDomainModelCoffeeShopGraph((fact) =>
			facts.push(fact),
		);

		await pickupCounter.pickUp("order-1");

		expect(facts).toContainEqual({
			kind: "OrderDecided",
			accepted: false,
			decision: "order-1 is placed, not ready, so I refuse",
		});
		expect(facts.map((fact) => fact.kind)).not.toContain("OrderSaved");
	});

	it("shows the real status check of the aggregate", () => {
		expect(orderStatusCheck).toBe("if (this.status !== requiredStatus)");
	});
});
