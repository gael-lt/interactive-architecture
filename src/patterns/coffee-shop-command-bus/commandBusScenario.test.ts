import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createRepositoryCoffeeShopGraph } from "../coffee-shop-repository/repositoryScenario.ts";
import { runEveryUseCase } from "../coffee-shop-transaction-script/runEveryUseCase.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import {
	commandControllerIds,
	createCommandBusCoffeeShopGraph,
} from "./commandBusScenario.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

describe("coffee shop command bus", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createRepositoryCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createCommandBusCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it.each(commandControllerIds)("connects %s to the bus only", (id) => {
		const { edges } = createCommandBusCoffeeShopGraph(() => {});

		const targets = edges
			.filter((edge) => edge.source === id)
			.map((edge) => edge.target);

		expect(targets).toEqual([coffeeShopComponentIds.commandBus]);
	});

	it("sends writes through the bus and reads around it", async () => {
		const facts: CoffeeShopFact[] = [];
		const { barista, pickupCounter } = createCommandBusCoffeeShopGraph((fact) =>
			facts.push(fact),
		);

		await barista.markReady("order-2");
		await pickupCounter.getOrder("order-2");

		const handlerIds = facts.flatMap((fact) =>
			fact.kind === "CommandRouted" ? [fact.handlerId] : [],
		);
		expect(handlerIds).toEqual([coffeeShopComponentIds.markReadyHandler]);
	});
});
