import type { Edge, Node } from "@xyflow/react";
import { describe, expect, it } from "vitest";
import { layoutWithElk } from "./useElkLayout.ts";

describe("layoutWithElk", () => {
	it("lays out a linear chain left-to-right with strictly increasing x", async () => {
		const nodes: Node[] = [
			{ id: "a", position: { x: 0, y: 0 }, data: {} },
			{ id: "b", position: { x: 0, y: 0 }, data: {} },
			{ id: "c", position: { x: 0, y: 0 }, data: {} },
		];
		const edges: Edge[] = [
			{ id: "a-b", source: "a", target: "b" },
			{ id: "b-c", source: "b", target: "c" },
		];

		const result = await layoutWithElk(nodes, edges);

		const xs = result.map((node) => node.position.x);
		expect(xs[0]).toBeLessThan(xs[1]);
		expect(xs[1]).toBeLessThan(xs[2]);
	});

	it("places fan-out targets at the same x with different y", async () => {
		const nodes: Node[] = [
			{ id: "root", position: { x: 0, y: 0 }, data: {} },
			{ id: "leaf-a", position: { x: 0, y: 0 }, data: {} },
			{ id: "leaf-b", position: { x: 0, y: 0 }, data: {} },
		];
		const edges: Edge[] = [
			{ id: "root-a", source: "root", target: "leaf-a" },
			{ id: "root-b", source: "root", target: "leaf-b" },
		];

		const result = await layoutWithElk(nodes, edges);

		const leafA = findNode(result, "leaf-a");
		const leafB = findNode(result, "leaf-b");
		expect(leafA.position.x).toBe(leafB.position.x);
		expect(leafA.position.y).not.toBe(leafB.position.y);
	});

	it("places components on one row below their anchor", async () => {
		const nodes: Node[] = ["client", "bus", "first", "second", "handler"].map(
			(id) => ({ id, position: { x: 0, y: 0 }, data: {} }),
		);
		const edges: Edge[] = [
			{ id: "client-bus", source: "client", target: "bus" },
			{ id: "bus-first", source: "bus", target: "first" },
			{ id: "bus-second", source: "bus", target: "second" },
			{ id: "bus-handler", source: "bus", target: "handler" },
		];

		const result = await layoutWithElk(
			nodes,
			edges,
			new Map(),
			new Map([
				["first", "bus"],
				["second", "bus"],
			]),
		);

		const bus = findNode(result, "bus").position;
		const first = findNode(result, "first").position;
		const second = findNode(result, "second").position;
		expect(first.y).toBeGreaterThan(bus.y);
		expect(second.y).toBe(first.y);
		expect(second.x).toBeGreaterThan(first.x);
		expect(findNode(result, "handler").position.x).toBeGreaterThan(second.x);
	});

	it("preserves all non-position fields on the input nodes", async () => {
		const nodes: Node[] = [
			{
				id: "a",
				type: "custom",
				position: { x: 0, y: 0 },
				data: { marker: "keep-me" },
			},
			{ id: "b", position: { x: 0, y: 0 }, data: {} },
		];
		const edges: Edge[] = [{ id: "a-b", source: "a", target: "b" }];

		const result = await layoutWithElk(nodes, edges);

		const a = findNode(result, "a");
		expect(a.type).toBe("custom");
		expect(a.data).toEqual({ marker: "keep-me" });
	});
});

function findNode(nodes: Node[], id: string): Node {
	const node = nodes.find((candidate) => candidate.id === id);
	if (!node) {
		throw new Error(`Expected node ${id} in layout result`);
	}
	return node;
}
