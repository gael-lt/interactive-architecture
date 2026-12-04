import { describe, expect, it } from "vitest";
import { coffeeShopUseCases } from "./coffeeShopUseCases.ts";
import {
	connectReactions,
	layOutEventStorming,
} from "./eventStormingLayout.ts";

const nodes = layOutEventStorming(coffeeShopUseCases);

describe("event storming layout", () => {
	it("gives every note its own id", () => {
		const ids = new Set(nodes.map((node) => node.id));
		expect(ids.size).toBe(nodes.length);
	});

	it.each(coffeeShopUseCases)(
		"puts command, aggregate, and event on one line for $command",
		({ command, aggregate, event }) => {
			const trio = [command, `${aggregate}: ${command}`, event].map((id) =>
				nodes.find((node) => node.id === id),
			);
			const columns = trio.map((node) => node?.position.x ?? 0);

			expect(new Set(trio.map((node) => node?.position.y)).size).toBe(1);
			expect(columns).toEqual([...columns].sort((left, right) => left - right));
		},
	);

	it("connects only existing notes", () => {
		const ids = nodes.map((node) => node.id);
		const ends = connectReactions(coffeeShopUseCases).flatMap((edge) => [
			edge.source,
			edge.target,
		]);

		expect(ends).toHaveLength(4);
		expect(ids).toEqual(expect.arrayContaining(ends));
	});
});
