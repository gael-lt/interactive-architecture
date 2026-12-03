import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createCommandBusCoffeeShopGraph } from "../coffee-shop-command-bus/commandBusScenario.ts";
import { runEveryUseCase } from "../coffee-shop-transaction-script/runEveryUseCase.ts";
import type { CoffeeShopGraph } from "../coffee-shop-transaction-script/types.ts";
import { createBusMiddlewareCoffeeShopGraph } from "./busMiddlewareScenario.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

async function recordKinds(run: (graph: CoffeeShopGraph) => Promise<unknown>) {
	const facts: CoffeeShopFact[] = [];
	await run(createBusMiddlewareCoffeeShopGraph((fact) => facts.push(fact)));
	return facts.map((fact) => fact.kind);
}

describe("coffee shop bus middleware", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createCommandBusCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createBusMiddlewareCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it("commits accepted commands and rolls back refused ones", async () => {
		const accepted = await recordKinds(({ barista }) =>
			barista.startPreparing("order-1"),
		);
		const refused = await recordKinds(({ pickupCounter }) =>
			pickupCounter.pickUp("order-1"),
		);

		expect(accepted).toContain("TransactionCommitted");
		expect(refused).toContain("TransactionRolledBack");
	});
});
