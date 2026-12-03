import {
	createTimeline,
	findCursorAtTime,
	getNextStep,
	getPreviousStep,
} from "./Timeline.ts";
import type {
	LogicalTime,
	PlaybackSnapshot,
	SemanticEvent,
	Timeline,
} from "./types.ts";

export interface PlaybackScheduler {
	start(callback: (elapsedMilliseconds: number) => void): void;
	stop(): void;
}

export interface TimelinePosition {
	readonly cursor: number;
	readonly time: LogicalTime;
	readonly status: PlaybackSnapshot["status"];
}

const DEFAULT_SPEED = 1;

export class PlaybackController<TEvent extends SemanticEvent = SemanticEvent> {
	private timeline: Timeline<TEvent>;
	private snapshot: PlaybackSnapshot;
	private readonly listeners = new Set<() => void>();
	private playing = false;
	private readonly scheduler: PlaybackScheduler;

	public constructor(
		scheduler: PlaybackScheduler,
		timeline?: Timeline<TEvent>,
	) {
		this.scheduler = scheduler;
		this.timeline = timeline ?? createTimeline([]);
		this.snapshot = {
			status: "idle",
			time: 0,
			cursor: 0,
			end: this.timeline.end,
			speed: DEFAULT_SPEED,
			eventCount: this.timeline.events.length,
		};
	}

	public getSnapshot = (): PlaybackSnapshot => this.snapshot;

	public subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	public setTimeline(
		timeline: Timeline<TEvent>,
		position: TimelinePosition = { cursor: 0, time: 0, status: "idle" },
	): void {
		this.stopClock();
		this.timeline = timeline;
		this.publish({
			cursor: clamp(position.cursor, 0, timeline.events.length),
			time: clamp(position.time, 0, timeline.end),
			status: position.status,
		});
	}

	public step(): void {
		if (!this.canStep(this.snapshot)) {
			return;
		}

		const nextStep = getNextStep(this.timeline, this.snapshot.cursor);
		if (nextStep) {
			this.publish({
				cursor: nextStep.nextCursor,
				time: nextStep.time,
				status: "paused",
			});
			return;
		}

		this.publish({ time: this.timeline.end, status: "completed" });
	}

	public stepBack(earliestCursor = 0): void {
		if (!this.canStepBack(this.snapshot, earliestCursor)) {
			return;
		}

		const previousStep = getPreviousStep(
			this.timeline,
			this.snapshot.cursor,
			earliestCursor,
		);
		if (!previousStep) {
			return;
		}
		this.publish({ cursor: previousStep.nextCursor, time: previousStep.time });
	}

	public play(): void {
		if (this.snapshot.eventCount === 0 || this.snapshot.status === "playing") {
			return;
		}
		if (this.snapshot.status === "completed") {
			return;
		}

		const cursor = findCursorAtTime(this.timeline, this.snapshot.time);
		const reachedEnd =
			this.snapshot.time >= this.timeline.end &&
			cursor === this.snapshot.eventCount;
		this.publish({
			cursor,
			status: reachedEnd ? "completed" : "playing",
		});
		if (!reachedEnd) {
			this.startClock();
		}
	}

	public pause(): void {
		if (this.snapshot.status !== "playing") {
			return;
		}
		this.stopClock();
		this.publish({ status: "paused" });
	}

	public reset(): void {
		this.stopClock();
		this.publish({ cursor: 0, time: 0, status: "idle" });
	}

	public replay(): void {
		this.reset();
		this.play();
	}

	public seek(time: LogicalTime): void {
		if (this.snapshot.eventCount === 0) {
			return;
		}

		this.stopClock();
		const nextTime = clamp(time, 0, this.timeline.end);
		this.publish({
			cursor: findCursorAtTime(this.timeline, nextTime),
			time: nextTime,
			status: nextTime >= this.timeline.end ? "completed" : "paused",
		});
	}

	public setSpeed(speed: number): void {
		if (!Number.isFinite(speed) || speed <= 0) {
			throw new Error(`Playback speed must be positive, received ${speed}`);
		}
		this.publish({ speed });
	}

	public stop(): void {
		this.stopClock();
	}

	public dispose(): void {
		this.stopClock();
		this.listeners.clear();
	}

	public canStep(snapshot: PlaybackSnapshot): boolean {
		if (
			snapshot.eventCount === 0 ||
			snapshot.status === "playing" ||
			snapshot.status === "completed"
		) {
			return false;
		}
		return (
			snapshot.cursor < snapshot.eventCount || snapshot.time < snapshot.end
		);
	}

	public canStepBack(snapshot: PlaybackSnapshot, earliestCursor = 0): boolean {
		return (
			snapshot.status === "paused" &&
			getPreviousStep(this.timeline, snapshot.cursor, earliestCursor) !==
				undefined
		);
	}

	public isTerminalStep(snapshot: PlaybackSnapshot): boolean {
		return (
			snapshot.eventCount > 0 &&
			snapshot.cursor === snapshot.eventCount &&
			snapshot.status !== "completed"
		);
	}

	private readonly tick = (elapsedMilliseconds: number): void => {
		if (this.snapshot.status !== "playing") {
			return;
		}

		const time = Math.min(
			this.timeline.end,
			this.snapshot.time + elapsedMilliseconds * this.snapshot.speed,
		);
		const reachedEnd = time >= this.timeline.end;
		if (reachedEnd) {
			this.stopClock();
		}
		this.publish({
			time,
			cursor: reachedEnd
				? this.timeline.events.length
				: findCursorAtTime(this.timeline, time),
			status: reachedEnd ? "completed" : "playing",
		});
	};

	private startClock(): void {
		if (this.playing) {
			return;
		}
		this.playing = true;
		this.scheduler.start(this.tick);
	}

	private stopClock(): void {
		if (!this.playing) {
			return;
		}
		this.playing = false;
		this.scheduler.stop();
	}

	private publish(
		change: Partial<
			Pick<PlaybackSnapshot, "status" | "time" | "cursor" | "speed">
		>,
	): void {
		this.snapshot = {
			...this.snapshot,
			...change,
			end: this.timeline.end,
			eventCount: this.timeline.events.length,
		};
		this.listeners.forEach((listener) => {
			listener();
		});
	}
}

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(Math.max(value, minimum), maximum);
}
