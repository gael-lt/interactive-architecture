import { describe, expect, it } from "vitest";
import {
	PlaybackController,
	type PlaybackScheduler,
} from "./PlaybackController.ts";
import { createTimeline } from "./Timeline.ts";
import type { SemanticEvent } from "./types.ts";

class ManualScheduler implements PlaybackScheduler {
	private callback: ((elapsedMilliseconds: number) => void) | undefined;
	public starts = 0;
	public stops = 0;

	public start(callback: (elapsedMilliseconds: number) => void): void {
		this.callback = callback;
		this.starts += 1;
	}

	public stop(): void {
		this.callback = undefined;
		this.stops += 1;
	}

	public tick(elapsedMilliseconds: number): void {
		this.callback?.(elapsedMilliseconds);
	}
}

function event(id: string, sequence: number, time: number): SemanticEvent {
	return {
		id,
		sequence,
		time,
		duration: 100,
		kind: "Fact",
		subjectIds: ["component"],
		payload: {},
		explanationId: "fact",
	};
}

function createController() {
	const scheduler = new ManualScheduler();
	const timeline = createTimeline([
		event("a", 0, 0),
		event("b", 1, 100),
		event("c", 2, 200),
	]);
	const controller = new PlaybackController(scheduler, timeline);
	return { controller, scheduler };
}

describe("PlaybackController", () => {
	it("steps through events and requires End to acknowledge the final event", () => {
		const { controller } = createController();

		controller.step();
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 1,
			time: 0,
			status: "paused",
		});
		controller.step();
		controller.step();

		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 200,
			status: "paused",
		});
		expect(controller.isTerminalStep(controller.getSnapshot())).toBe(true);

		controller.step();
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 300,
			status: "completed",
		});
		expect(controller.canStep(controller.getSnapshot())).toBe(false);
	});

	it("steps back until the first event and forward again", () => {
		const { controller } = createController();
		controller.step();
		expect(controller.canStepBack(controller.getSnapshot())).toBe(false);
		controller.step();
		controller.step();

		controller.stepBack();
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 2,
			time: 100,
			status: "paused",
		});
		controller.stepBack();
		controller.stepBack();
		expect(controller.getSnapshot()).toMatchObject({ cursor: 1, time: 0 });

		controller.step();
		expect(controller.getSnapshot()).toMatchObject({ cursor: 2, time: 100 });
	});

	it("plays, pauses, resumes, and holds the final event for its duration", () => {
		const { controller, scheduler } = createController();

		controller.play();
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 1,
			time: 0,
			status: "playing",
		});
		scheduler.tick(50);
		expect(controller.getSnapshot()).toMatchObject({ cursor: 1, time: 50 });

		controller.pause();
		scheduler.tick(100);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 1,
			time: 50,
			status: "paused",
		});

		controller.play();
		scheduler.tick(50);
		expect(controller.getSnapshot()).toMatchObject({ cursor: 2, time: 100 });
		scheduler.tick(100);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 200,
			status: "playing",
		});
		scheduler.tick(99);
		expect(controller.getSnapshot().status).toBe("playing");
		scheduler.tick(1);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 300,
			status: "completed",
		});
	});

	it("seeks backward and forward without changing event outcomes", () => {
		const { controller } = createController();

		controller.seek(200);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 200,
			status: "paused",
		});
		expect(controller.isTerminalStep(controller.getSnapshot())).toBe(true);

		controller.seek(0);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 1,
			time: 0,
			status: "paused",
		});

		controller.seek(300);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 300,
			status: "completed",
		});
	});

	it("reset returns to the initial cursor and replay preserves the recording", () => {
		const { controller, scheduler } = createController();

		controller.seek(300);
		controller.reset();
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 0,
			time: 0,
			status: "idle",
		});

		controller.replay();
		scheduler.tick(300);
		expect(controller.getSnapshot()).toMatchObject({
			cursor: 3,
			time: 300,
			status: "completed",
		});
	});

	it("speed changes presentation timing only", () => {
		const { controller, scheduler } = createController();

		controller.setSpeed(2);
		controller.play();
		scheduler.tick(50);

		expect(controller.getSnapshot()).toMatchObject({
			cursor: 2,
			time: 100,
			speed: 2,
		});
		expect(() => controller.setSpeed(0)).toThrow(
			"Playback speed must be positive",
		);
	});

	it("supports extending a completed recording at its live end", () => {
		const { controller } = createController();
		controller.seek(300);

		controller.setTimeline(
			createTimeline([
				event("a", 0, 0),
				event("b", 1, 100),
				event("c", 2, 200),
				event("d", 3, 400),
			]),
			{ cursor: 3, time: 300, status: "paused" },
		);
		controller.step();

		expect(controller.getSnapshot()).toMatchObject({
			cursor: 4,
			time: 400,
			status: "paused",
		});
		expect(controller.isTerminalStep(controller.getSnapshot())).toBe(true);
	});

	it("disables playback for an empty timeline and cleans up its scheduler", () => {
		const scheduler = new ManualScheduler();
		const controller = new PlaybackController(scheduler);

		controller.play();
		controller.step();
		expect(controller.getSnapshot().eventCount).toBe(0);
		expect(scheduler.starts).toBe(0);

		controller.dispose();
		expect(scheduler.stops).toBe(0);
	});
});
