import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createDomainModelCoffeeShopGraph } from "../coffee-shop-domain-model/domainModelScenario.ts";
import { runEveryUseCase } from "../coffee-shop-transaction-script/runEveryUseCase.ts";
import { coffeeShopComponentIds } from "../coffee-shop-transaction-script/types.ts";
import { createRepositoryCoffeeShopGraph } from "./repositoryScenario.ts";

const orderIds = ["order-1", "order-2", "order-3", "unknown"];

describe("coffee shop repository", () => {
	it.each(orderIds)("behaves like the previous stage for %s", async (id) => {
		const previousStage = await runEveryUseCase(
			createDomainModelCoffeeShopGraph(() => {}),
			id,
		);
		const currentStage = await runEveryUseCase(
			createRepositoryCoffeeShopGraph(() => {}),
			id,
		);

		expect(currentStage).toEqual(previousStage);
	});

	it("leaves all the mapping to the repository", async () => {
		const facts: CoffeeShopFact[] = [];
		const { barista } = createRepositoryCoffeeShopGraph((fact) =>
			facts.push(fact),
		);

		await barista.startPreparing("order-1");

		const mapperIds = facts.flatMap((fact) =>
			fact.kind === "OrderMapped" ? [fact.mapperId] : [],
		);
		expect(mapperIds).toEqual([
			coffeeShopComponentIds.repository,
			coffeeShopComponentIds.repository,
		]);
	});
});
