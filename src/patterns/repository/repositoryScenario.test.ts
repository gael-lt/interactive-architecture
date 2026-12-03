import { describe, expect, it } from "vitest";
import type { RepositoryFact } from "../../domain/repository/types.ts";
import { createTimeline } from "../../simulation/Timeline.ts";
import { adaptRepositoryFacts } from "./repositoryAdapter.ts";
import {
	captureRepositorySnapshot,
	createRepositoryGraph,
	repositoryActions,
} from "./repositoryScenario.ts";
import { projectRepositoryScene } from "./repositorySceneState.ts";

describe("repository", () => {
	it("returns the item it saved", async () => {
		const { updateClient, readClient } = createRepositoryGraph(() => {});
		const item = { id: "item-1", shape: "star", color: "amber" } as const;

		await updateClient.updateItem(item);

		await expect(readClient.readItem("item-1")).resolves.toEqual(item);
		await expect(readClient.readItem("unknown")).resolves.toBeUndefined();
	});

	it("projects the stored row forward and backward", async () => {
		const facts: RepositoryFact[] = [];
		const graph = createRepositoryGraph((fact) => facts.push(fact));
		const initialSnapshot = captureRepositorySnapshot(graph);
		await repositoryActions
			.updateItem({ id: "item-1", shape: "star", color: "amber" })
			.execute(graph);
		const events = adaptRepositoryFacts(facts, {
			actionId: "action-0",
			firstSequence: 0,
			startTime: 0,
		});
		const recording = {
			initialSnapshot,
			timeline: createTimeline(events),
			actionCount: 1,
		};

		expect(projectRepositoryScene(recording, 7).rows[0]?.look).toBe(
			"amber star",
		);
		expect(projectRepositoryScene(recording, 4).rows[0]?.look).toBe(
			"teal square",
		);
	});
});
