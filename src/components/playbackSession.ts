import type {
	DomainFact,
	DomainFactObserver,
} from "../domain/shared/ObservedComponent.ts";
import type {
	PatternAction,
	PatternDefinition,
	PatternGraph,
	PatternSceneState,
} from "../patterns/types.ts";
import {
	PlaybackController,
	type PlaybackScheduler,
} from "../simulation/PlaybackController.ts";
import { createTimeline } from "../simulation/Timeline.ts";
import type {
	PatternRecording,
	PlaybackSnapshot,
	SemanticEvent,
} from "../simulation/types.ts";

const ACTION_GAP_MILLISECONDS = 500;

export type RecordingStatus = "ready" | "recording" | "error";

export interface PlaybackSessionSnapshot<
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
> {
	readonly recording: PatternRecording<TEvent, TSnapshot>;
	readonly playback: PlaybackSnapshot;
	readonly sceneState: TSceneState;
	readonly previousSceneState: TSceneState;
	readonly recordingStatus: RecordingStatus;
	readonly error?: string;
	readonly canStartAction: boolean;
	readonly canStep: boolean;
	readonly canStepBack: boolean;
	readonly isTerminalStep: boolean;
	readonly hasRecording: boolean;
}

export class PlaybackSession<
	TGraph extends PatternGraph,
	TFact extends DomainFact,
	TEvent extends SemanticEvent,
	TSnapshot,
	TSceneState extends PatternSceneState<TEvent>,
> {
	private readonly graph: TGraph;
	private readonly controller: PlaybackController<TEvent>;
	private readonly listeners = new Set<() => void>();
	private recording: PatternRecording<TEvent, TSnapshot>;
	private sceneState: TSceneState;
	private previousSceneState: TSceneState;
	private snapshot: PlaybackSessionSnapshot<TEvent, TSnapshot, TSceneState>;
	private recordingStatus: RecordingStatus = "ready";
	private error: string | undefined;
	private active = true;
	private projectedRecording: PatternRecording<TEvent, TSnapshot> | undefined;
	private projectedCursor = -1;
	private currentActionCursor = 0;
	private observeFact: DomainFactObserver<TFact> = () => {};
	private readonly definition: PatternDefinition<
		TGraph,
		TFact,
		TEvent,
		TSnapshot,
		TSceneState
	>;

	public constructor(
		definition: PatternDefinition<
			TGraph,
			TFact,
			TEvent,
			TSnapshot,
			TSceneState
		>,
		scheduler: PlaybackScheduler,
	) {
		this.definition = definition;
		this.graph = definition.createGraph((fact) => this.observeFact(fact));
		this.recording = {
			initialSnapshot: definition.captureInitialSnapshot(this.graph),
			timeline: createTimeline([]),
			actionCount: 0,
		};
		this.controller = new PlaybackController<TEvent>(scheduler);
		this.sceneState = definition.project(this.recording, 0);
		this.previousSceneState = this.sceneState;
		this.controller.subscribe(this.publish);
		this.snapshot = this.createSnapshot();
	}

	public getSnapshot = (): PlaybackSessionSnapshot<
		TEvent,
		TSnapshot,
		TSceneState
	> => this.snapshot;

	public getGraph = (): TGraph => this.graph;

	public subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	public activate(): void {
		this.active = true;
		this.publish();
	}

	public deactivate(): void {
		this.active = false;
		this.controller.pause();
		this.publish();
	}

	public dispose(): void {
		this.active = false;
		this.controller.dispose();
		this.listeners.clear();
	}

	public startAction = (action: PatternAction<TGraph>): void => {
		void this.record(action);
	};

	public step = (): void => this.controller.step();
	public stepBack = (): void =>
		this.controller.stepBack(this.currentActionCursor);
	public play = (): void => this.controller.play();
	public pause = (): void => this.controller.pause();
	public reset = (): void => this.controller.reset();
	public replay = (): void => this.controller.replay();
	public seek = (time: number): void => this.controller.seek(time);
	public setSpeed = (speed: number): void => this.controller.setSpeed(speed);

	private async record(action: PatternAction<TGraph>): Promise<void> {
		if (!this.snapshot.canStartAction) {
			return;
		}

		this.recordingStatus = "recording";
		this.error = undefined;
		this.publish();
		const facts: TFact[] = [];
		this.observeFact = (fact) => facts.push(fact);

		try {
			await action.execute(this.graph);
			if (!this.active) {
				return;
			}

			const previousPlayback = this.controller.getSnapshot();
			const context = {
				actionId: `action-${this.recording.actionCount}`,
				firstSequence: this.recording.timeline.events.length,
				startTime:
					this.recording.timeline.events.length === 0
						? 0
						: this.recording.timeline.end + ACTION_GAP_MILLISECONDS,
			};
			const newEvents = this.definition.adapt(facts, context);
			if (newEvents.length === 0) {
				throw new Error("Pattern action produced no semantic events");
			}

			this.recording = {
				...this.recording,
				timeline: createTimeline([
					...this.recording.timeline.events,
					...newEvents,
				]),
				actionCount: this.recording.actionCount + 1,
			};
			this.currentActionCursor = context.firstSequence;
			this.controller.setTimeline(this.recording.timeline, {
				cursor: previousPlayback.cursor,
				time: previousPlayback.time,
				status: previousPlayback.eventCount === 0 ? "idle" : "paused",
			});
			this.controller.step();
			this.recordingStatus = "ready";
			this.publish();
		} catch (error) {
			if (!this.active) {
				return;
			}
			this.recordingStatus = "error";
			this.error =
				error instanceof Error ? error.message : "Unable to record the action";
			this.publish();
		} finally {
			this.observeFact = () => {};
		}
	}

	private readonly publish = (): void => {
		this.updateProjection();
		this.snapshot = this.createSnapshot();
		this.listeners.forEach((listener) => {
			listener();
		});
	};

	private updateProjection(): void {
		const playback = this.controller.getSnapshot();
		if (
			this.projectedRecording === this.recording &&
			this.projectedCursor === playback.cursor
		) {
			return;
		}

		this.sceneState = this.definition.project(this.recording, playback.cursor);
		this.previousSceneState = this.definition.project(
			this.recording,
			Math.max(0, playback.cursor - 1),
		);
		this.projectedRecording = this.recording;
		this.projectedCursor = playback.cursor;
	}

	private createSnapshot(): PlaybackSessionSnapshot<
		TEvent,
		TSnapshot,
		TSceneState
	> {
		const playback = this.controller.getSnapshot();
		const hasRecording = playback.eventCount > 0;
		const atLiveEnd =
			playback.status === "completed" &&
			playback.cursor === playback.eventCount &&
			playback.time === playback.end;

		return {
			recording: this.recording,
			playback,
			sceneState: this.sceneState,
			previousSceneState: this.previousSceneState,
			recordingStatus: this.recordingStatus,
			error: this.error,
			canStartAction:
				this.active &&
				this.recordingStatus !== "recording" &&
				(!hasRecording || atLiveEnd),
			canStep: this.controller.canStep(playback),
			canStepBack: this.controller.canStepBack(
				playback,
				this.currentActionCursor,
			),
			isTerminalStep: this.controller.isTerminalStep(playback),
			hasRecording,
		};
	}
}
