import type { GetItemColorHandler } from "../../domain/query-bus/GetItemColorHandler.ts";
import type { GetItemShapeHandler } from "../../domain/query-bus/GetItemShapeHandler.ts";
import type { QueryBus } from "../../domain/query-bus/QueryBus.ts";
import type { QueryBusClient } from "../../domain/query-bus/QueryBusClient.ts";
import type { QueryBusFact } from "../../domain/query-bus/types.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const queryBusComponentIds = {
	client: "query-bus-client",
	bus: "query-bus",
	colorHandler: "get-item-color-handler",
	shapeHandler: "get-item-shape-handler",
} as const;

export type QueryBusEvent = SemanticEvent<QueryBusFact["kind"], QueryBusFact>;

export interface QueryBusResult {
	readonly label: "color" | "shape";
	readonly value: string;
}

export interface QueryBusSnapshot {
	readonly lastResult: QueryBusResult | null;
}

export type QueryBusSceneState = PatternSceneState<QueryBusEvent> &
	QueryBusSnapshot;

export interface QueryBusGraph extends PatternGraph {
	readonly client: QueryBusClient;
	readonly bus: QueryBus;
	readonly colorHandler: GetItemColorHandler;
	readonly shapeHandler: GetItemShapeHandler;
}
