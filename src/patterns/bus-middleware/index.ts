import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptBusMiddlewareFacts } from "./busMiddlewareAdapter.ts";
import { createBusMiddlewareGraph } from "./busMiddlewareScenario.ts";
import { projectBusMiddlewareScene } from "./busMiddlewareSceneState.ts";
import type {
	BusMiddlewareEvent,
	BusMiddlewareGraph,
	BusMiddlewareSceneState,
} from "./types.ts";

export const busMiddlewareDefinition: PatternDefinition<
	BusMiddlewareGraph,
	BusMiddlewareFact,
	BusMiddlewareEvent,
	null,
	BusMiddlewareSceneState
> = {
	createGraph: createBusMiddlewareGraph,
	captureInitialSnapshot: () => null,
	adapt: adaptBusMiddlewareFacts,
	project: projectBusMiddlewareScene,
};

export { getBusMiddlewareExplanation } from "./busMiddlewareExplanations.tsx";
export { busMiddlewareActions } from "./busMiddlewareScenario.ts";
