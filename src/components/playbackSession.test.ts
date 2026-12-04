import { describe, expect, it } from "vitest";
import type {
	PatternDefinition,
	PatternGraph,
	PatternSceneState,
} from "../patterns/types.ts";
import type { PlaybackScheduler } from "../simulation/PlaybackController.ts";
import type { SemanticEvent } from "../simulation/types.ts";
import { PlaybackSession } from "./playbackSession.ts";

class ManualScheduler implements PlaybackScheduler {
	private callback: ((elapsedMilliseconds: number) => void) | undefined;

	public start(callback: (elapsedMilliseconds: number) => void): void {
		this.callback = callback;
	}

	public stop(): void {
		this.callback = undefined;
	}

	public tick(elapsedMilliseconds: number): void {
		this.callback?.(elapsedMilliseconds);
	}
}

type TestFact = { readonly kind: "ValueRecorded"; readonly value: string };
type TestEvent = SemanticEvent<"ValueRecorded", TestFact>;
type TestSnapshot = { readonly values: readonly string[] };
type TestSceneState = PatternSceneState<TestEvent> & TestSnapshot;

interface TestGraph extends PatternGraph {
	executions: number;
	record(value: string): void;
}

function createDefinition(): PatternDefinition<
	TestGraph,
	TestFact,
	TestEvent,
	TestSnapshot,
	TestSceneState
> {
	return {
		createGraph(observe) {
			return {
				components: [],
				edges: [],
				executions: 0,
				record(value) {
					this.executions += 1;
					observe({ kind: "ValueRecorded", value });
				},
			};
		},
		captureInitialSnapshot: () => ({ values: ["initial"] }),
		adapt(facts, context) {
			return facts.map((fact, index) => ({
				id: `${context.actionId}.${index}`,
				sequence: context.firstSequence + index,
				time: context.startTime + index * 100,
				duration: 100,
				kind: fact.kind,
				subjectIds: ["component"],
				payload: fact,
				explanationId: "test.value",
			}));
		},
		project(recording, cursor) {
			const history = recording.timeline.events.slice(0, cursor);
			return {
				values: [
					...recording.initialSnapshot.values,
					...history.map((event) => event.payload.value),
				],
				history,
				currentEvent: history.at(-1),
				activeComponentIds: history.at(-1)?.subjectIds ?? [],
			};
		},
	};
}

function createSession() {
	const scheduler = new ManualScheduler();
	const session = new PlaybackSession(createDefinition(), scheduler);
	const action = {
		execute: (graph: TestGraph) => {
			graph.record("next");
			return Promise.resolve();
		},
	};
	return { session, scheduler, action };
}

describe("PlaybackSession", () => {
	it("starts empty and records an action once into a cumulative timeline", async () => {
		const { session, action } = createSession();
		expect(session.getSnapshot().sceneState.values).toEqual(["initial"]);
		expect(session.getSnapshot().canStartAction).toBe(true);

		session.startAction(action);
		await Promise.resolve();

		expect(session.getSnapshot().recording.actionCount).toBe(1);
		expect(session.getSnapshot().sceneState.values).toEqual([
			"initial",
			"next",
		]);
		expect(session.getSnapshot().previousSceneState.values).toEqual([
			"initial",
		]);
		expect(session.getSnapshot().playback.cursor).toBe(1);
		expect(session.getSnapshot().canStartAction).toBe(false);

		session.step();
		expect(session.getSnapshot().playback.status).toBe("completed");
		expect(session.getSnapshot().canStartAction).toBe(true);

		session.startAction(action);
		await Promise.resolve();
		expect(session.getSnapshot().recording.actionCount).toBe(2);
		expect(session.getSnapshot().recording.timeline.events).toHaveLength(2);
		expect(
			new Set(
				session
					.getSnapshot()
					.recording.timeline.events.map((event) => event.id),
			).size,
		).toBe(2);
	});

	it("reset, seek, and replay never execute the domain action again", async () => {
		const { session, scheduler, action } = createSession();
		session.startAction(action);
		await Promise.resolve();
		session.step();
		session.startAction(action);
		await Promise.resolve();
		session.step();

		session.reset();
		expect(session.getSnapshot().sceneState.values).toEqual(["initial"]);
		session.seek(100);
		expect(session.getSnapshot().sceneState.values).toEqual([
			"initial",
			"next",
		]);
		session.replay();
		scheduler.tick(1000);

		expect(session.getSnapshot().playback.status).toBe("completed");
		expect(session.getSnapshot().recording.timeline.events).toHaveLength(2);
		expect(session.getSnapshot().sceneState.values).toEqual([
			"initial",
			"next",
			"next",
		]);
	});

	it("steps back within the current action without executing it again", async () => {
		const { session, action } = createSession();
		session.startAction(action);
		await Promise.resolve();
		session.step();

		let executions = 0;
		session.startAction({
			execute: (graph: TestGraph) => {
				executions += 1;
				graph.record("first");
				graph.record("second");
				return Promise.resolve();
			},
		});
		await Promise.resolve();
		expect(session.getSnapshot().canStepBack).toBe(false);

		session.step();
		expect(session.getSnapshot().canStepBack).toBe(true);

		session.stepBack();
		session.stepBack();
		expect(session.getSnapshot().sceneState.values).toEqual([
			"initial",
			"next",
			"first",
		]);
		expect(session.getSnapshot().canStepBack).toBe(false);
		expect(session.getSnapshot().canStartAction).toBe(false);
		expect(executions).toBe(1);
	});

	it("deduplicates concurrent action starts", async () => {
		const { session } = createSession();
		let resolveAction: (() => void) | undefined;
		let executions = 0;
		const action = {
			execute: (graph: TestGraph) => {
				executions += 1;
				graph.record("deferred");
				return new Promise<void>((resolve) => {
					resolveAction = resolve;
				});
			},
		};

		session.startAction(action);
		session.startAction(action);
		expect(executions).toBe(1);

		resolveAction?.();
		await Promise.resolve();
		expect(session.getSnapshot().recording.actionCount).toBe(1);
	});

	it("ignores a late action completion after deactivation", async () => {
		const { session } = createSession();
		let resolveAction: (() => void) | undefined;
		session.startAction({
			execute: () =>
				new Promise<void>((resolve) => {
					resolveAction = resolve;
				}),
		});

		session.deactivate();
		resolveAction?.();
		await Promise.resolve();

		expect(session.getSnapshot().recording.actionCount).toBe(0);
	});

	it("reuses the projected scene for time-only playback ticks", async () => {
		const { session, scheduler, action } = createSession();
		session.startAction(action);
		await Promise.resolve();
		session.reset();
		session.play();
		const sceneState = session.getSnapshot().sceneState;

		scheduler.tick(10);

		expect(session.getSnapshot().sceneState).toBe(sceneState);
		expect(session.getSnapshot().playback.time).toBe(10);
	});
});
