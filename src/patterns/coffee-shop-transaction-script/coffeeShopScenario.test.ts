import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createCoffeeShopGraph } from "./coffeeShopScenario.ts";

function createScenario() {
	const facts: CoffeeShopFact[] = [];
	const graph = createCoffeeShopGraph((fact) => facts.push(fact));
	return { ...graph, facts };
}

describe("coffee shop transaction scripts", () => {
	it("moves a new order through its whole lifecycle", async () => {
		const { orderCounter, barista, pickupCounter, pickupScreen } =
			createScenario();

		await orderCounter.placeOrder("Margaret", ["latte"]);
		await barista.startPreparing("order-4");
		await barista.markReady("order-4");

		await expect(pickupScreen.getPickupScreen()).resolves.toEqual({
			kind: "pickup-screen",
			customerNames: ["Linus", "Margaret"],
		});
		await expect(pickupCounter.pickUp("order-4")).resolves.toMatchObject({
			kind: "order",
			order: { status: "picked-up" },
		});
	});

	it("notifies the customer inside the mark ready script", async () => {
		const { barista, facts } = createScenario();

		await barista.markReady("order-2");

		expect(facts.map((fact) => fact.kind)).toEqual([
			"RequestSent",
			"RequestReceived",
			"CollaboratorAsked",
			"OrderRead",
			"DecisionMade",
			"CollaboratorAsked",
			"OrderSaved",
			"CollaboratorAsked",
			"CustomerNotified",
			"ResponseReturned",
			"ResponseReceived",
		]);
	});

	it("rejects an order without drinks", async () => {
		const { orderCounter, database } = createScenario();

		await expect(orderCounter.placeOrder("Ada", [])).resolves.toMatchObject({
			kind: "rejected",
		});
		expect(database.captureOrders()).toHaveLength(3);
	});

	it.each([
		["startPreparing", "order-2"],
		["startPreparing", "order-3"],
		["markReady", "order-1"],
		["markReady", "order-3"],
		["pickUp", "order-1"],
		["pickUp", "order-2"],
		["pickUp", "unknown"],
	] as const)("rejects %s for %s without saving", async (useCase, id) => {
		const { barista, pickupCounter, database } = createScenario();
		const useCases = {
			startPreparing: () => barista.startPreparing(id),
			markReady: () => barista.markReady(id),
			pickUp: () => pickupCounter.pickUp(id),
		};
		const ordersBefore = database.captureOrders();

		await expect(useCases[useCase]()).resolves.toMatchObject({
			kind: "rejected",
		});
		expect(database.captureOrders()).toEqual(ordersBefore);
	});

	it("rejects picking up the same order twice", async () => {
		const { pickupCounter } = createScenario();

		await pickupCounter.pickUp("order-3");

		await expect(pickupCounter.pickUp("order-3")).resolves.toEqual({
			kind: "rejected",
			reason: "order-3 is picked-up, not ready",
		});
	});
});
