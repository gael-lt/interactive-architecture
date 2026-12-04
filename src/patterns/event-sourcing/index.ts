import type { EventSourcingFact } from "../../domain/event-sourcing/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptEventSourcingFacts } from "./eventSourcingAdapter.ts";
import {
	captureEventSourcingSnapshot,
	createEventSourcingGraph,
} from "./eventSourcingScenario.ts";
import { projectEventSourcingScene } from "./eventSourcingSceneState.ts";
import type {
	EventSourcingEvent,
	EventSourcingGraph,
	EventSourcingSceneState,
	EventSourcingSnapshot,
} from "./types.ts";

export const eventSourcingDefinition: PatternDefinition<
	EventSourcingGraph,
	EventSourcingFact,
	EventSourcingEvent,
	EventSourcingSnapshot,
	EventSourcingSceneState
> = {
	createGraph: createEventSourcingGraph,
	captureInitialSnapshot: captureEventSourcingSnapshot,
	adapt: adaptEventSourcingFacts,
	project: projectEventSourcingScene,
};

export { getEventSourcingExplanation } from "./eventSourcingExplanations.tsx";
export { eventSourcingActions } from "./eventSourcingScenario.ts";
