import type { CommandBusFact } from "../../domain/command-bus/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptCommandBusFacts } from "./commandBusAdapter.ts";
import {
	captureCommandBusSnapshot,
	createCommandBusGraph,
} from "./commandBusScenario.ts";
import { projectCommandBusScene } from "./commandBusSceneState.ts";
import type {
	CommandBusEvent,
	CommandBusGraph,
	CommandBusSceneState,
	CommandBusSnapshot,
} from "./types.ts";

export const commandBusDefinition: PatternDefinition<
	CommandBusGraph,
	CommandBusFact,
	CommandBusEvent,
	CommandBusSnapshot,
	CommandBusSceneState
> = {
	createGraph: createCommandBusGraph,
	captureInitialSnapshot: captureCommandBusSnapshot,
	adapt: adaptCommandBusFacts,
	project: projectCommandBusScene,
};

export { getCommandBusExplanation } from "./commandBusExplanations.tsx";
export { commandBusActions } from "./commandBusScenario.ts";
export type { CommandBusEvent, CommandBusSceneState } from "./types.ts";
