import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import type { CommandBusClient } from "../../domain/command-bus/CommandBusClient.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import { commandBusComponentIds } from "../command-bus/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const busMiddlewareComponentIds = {
	...commandBusComponentIds,
	logging: "LoggingMiddleware",
} as const;

export type BusMiddlewareEvent = SemanticEvent<
	BusMiddlewareFact["kind"],
	BusMiddlewareFact
>;

export type BusMiddlewareSceneState = PatternSceneState<BusMiddlewareEvent>;

export interface BusMiddlewareGraph extends PatternGraph {
	readonly client: CommandBusClient;
}
