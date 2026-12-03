import { describe, expect, it } from "vitest";
import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { adaptCoffeeShopFacts } from "./coffeeShopAdapter.ts";
import {
	captureCoffeeShopSnapshot,
	coffeeShopActions,
	createCoffeeShopGraph,
} from "./coffeeShopScenario.ts";
import { projectCoffeeShopScene } from "./coffeeShopSceneState.ts";
import { statusChecks } from "./statusChecks.ts";
import { coffeeShopComponentIds } from "./types.ts";

async function recordMarkReady() {
	const facts: CoffeeShopFact[] = [];
	const graph = createCoffeeShopGraph((fact) => facts.push(fact));
	const initialSnapshot = captureCoffeeShopSnapshot(graph);
	await coffeeShopActions.markReady("order-2").execute(graph);
	const events = adaptCoffeeShopFacts(facts, {
		actionId: "action-0",
		firstSequence: 0,
		startTime: 0,
	});
	return { initialSnapshot, timeline: createTimeline(events), actionCount: 1 };
}

describe("coffee shop recording", () => {
	it("attributes shared components to the calling controller", async () => {
		const { timeline } = await recordMarkReady();

		expect(timeline.events[3]?.subjectIds).toEqual([
			coffeeShopComponentIds.database,
			coffeeShopComponentIds.markReady,
		]);
		expect(timeline.events[3]?.causedBy).toBe(timeline.events[2]?.id);
		expect(timeline.end).toBe(5500);
	});

	it("projects the order status forward and backward", async () => {
		const recording = await recordMarkReady();

		const beforeSave = projectCoffeeShopScene(recording, 3);
		const completed = projectCoffeeShopScene(recording, 11);

		expect(beforeSave.orders[1]?.status).toBe("preparing");
		expect(completed.orders[1]?.status).toBe("ready");
		expect(completed.lastNotification).toBe("Grace: order-2 is ready");
		expect(projectCoffeeShopScene(recording, 3)).toEqual(beforeSave);
	});

	it("shows the real status check of each lifecycle controller", () => {
		expect(Object.values(statusChecks)).toEqual([
			'if (order.status !== "placed")',
			'if (order.status !== "preparing")',
			'if (order.status !== "ready")',
		]);
	});
});
