import { describe, expect, it } from "vitest";
import { GetItemColorHandler } from "./GetItemColorHandler.ts";
import { GetItemColorQuery } from "./GetItemColorQuery.ts";
import { GetItemShapeHandler } from "./GetItemShapeHandler.ts";
import { GetItemShapeQuery } from "./GetItemShapeQuery.ts";
import { QueryBus } from "./QueryBus.ts";
import { QueryBusClient } from "./QueryBusClient.ts";
import type { QueryBusFact } from "./types.ts";

function createScenario(facts: QueryBusFact[]) {
	const bus = new QueryBus((fact) => facts.push(fact));
	bus.register(new GetItemColorHandler(() => 0.5));
	bus.register(new GetItemShapeHandler(() => 0.5));
	const client = new QueryBusClient(bus, (fact) => facts.push(fact));
	return { bus, client };
}

describe("QueryBus", () => {
	it("routes a color query and returns its deterministic color", async () => {
		const facts: QueryBusFact[] = [];
		const { client } = createScenario(facts);

		const result = await client.ask(new GetItemColorQuery("item-1"));

		expect(result).toBe("emerald");
		expect(facts.map((fact) => fact.kind)).toEqual([
			"QueryDispatched",
			"QueryReceived",
			"HandlerSelected",
			"QueryRouted",
			"QueryAnswered",
			"QueryResultReturned",
			"QueryResultReceived",
		]);
		expect(facts[2]).toMatchObject({ handlerId: "get-item-color-handler" });
		expect(facts[6]).toMatchObject({ result: "emerald" });
	});

	it("routes a shape query and returns its deterministic shape", async () => {
		const facts: QueryBusFact[] = [];
		const { client } = createScenario(facts);

		const result = await client.ask(new GetItemShapeQuery("item-1"));

		expect(result).toBe("circle");
		expect(facts[2]).toMatchObject({ handlerId: "get-item-shape-handler" });
		expect(facts[6]).toMatchObject({ result: "circle" });
	});

	it("rejects a query without a matching handler", async () => {
		const bus = new QueryBus();
		bus.register(new GetItemColorHandler(() => 0));

		await expect(bus.dispatch(new GetItemShapeQuery("item-1"))).rejects.toThrow(
			"No handler found for query GetItemShapeQuery",
		);
	});

	it("rejects a query with multiple matching handlers before execution", async () => {
		const facts: QueryBusFact[] = [];
		const bus = new QueryBus((fact) => facts.push(fact));
		bus.register(new GetItemColorHandler(() => 0));
		bus.register(new GetItemColorHandler(() => 0.5));

		await expect(bus.dispatch(new GetItemColorQuery("item-1"))).rejects.toThrow(
			"Multiple handlers found for query GetItemColorQuery",
		);
		expect(facts.map((fact) => fact.kind)).toEqual(["QueryReceived"]);
	});

	it("uses the injected random source for every answer", async () => {
		const values = [0, 0.99];
		let callCount = 0;
		const handler = new GetItemShapeHandler(() => {
			const value = values[callCount] ?? 0;
			callCount += 1;
			return value;
		});
		const bus = new QueryBus();
		bus.register(handler);

		await expect(bus.dispatch(new GetItemShapeQuery("item-1"))).resolves.toBe(
			"square",
		);
		await expect(bus.dispatch(new GetItemShapeQuery("item-1"))).resolves.toBe(
			"star",
		);
		expect(callCount).toBe(2);
	});
});
