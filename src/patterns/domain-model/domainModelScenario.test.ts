import { describe, expect, it } from "vitest";
import type { DomainModelFact } from "../../domain/domain-model/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { adaptDomainModelFacts } from "./domainModelAdapter.ts";
import {
	captureDomainModelSnapshot,
	createDomainModelGraph,
	domainModelActions,
} from "./domainModelScenario.ts";
import { projectDomainModelScene } from "./domainModelSceneState.ts";
import { itemRule } from "./itemRule.ts";

describe("domain model", () => {
	it("protects the same rule from both clients", async () => {
		const { shapeClient, colorClient, item } = createDomainModelGraph(() => {});

		await expect(shapeClient.changeShape("star")).resolves.toEqual({
			accepted: false,
			reason: "a star must be amber, not teal",
		});
		await colorClient.changeColor("amber");
		await shapeClient.changeShape("star");
		await expect(colorClient.changeColor("teal")).resolves.toMatchObject({
			accepted: false,
		});
		expect(item.captureState()).toEqual({ shape: "star", color: "amber" });
	});

	it("projects the item forward and backward", async () => {
		const facts: DomainModelFact[] = [];
		const graph = createDomainModelGraph((fact) => facts.push(fact));
		const initialSnapshot = captureDomainModelSnapshot(graph);
		await domainModelActions.changeShape("circle").execute(graph);
		const events = adaptDomainModelFacts(facts, {
			actionId: "action-0",
			firstSequence: 0,
			startTime: 0,
		});
		const recording = {
			initialSnapshot,
			timeline: createTimeline(events),
			actionCount: 1,
		};

		expect(projectDomainModelScene(recording, 6).item.shape).toBe("circle");
		expect(projectDomainModelScene(recording, 3).item.shape).toBe("square");
	});

	it("shows the real rule of the item", () => {
		expect(itemRule).toBe(
			'if (next.shape === "star" && next.color !== "amber")',
		);
	});
});
