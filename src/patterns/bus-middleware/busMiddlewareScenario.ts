import { LoggingMiddleware } from "../../domain/bus-middleware/LoggingMiddleware.ts";
import { MiddlewareCommandBus } from "../../domain/bus-middleware/MiddlewareCommandBus.ts";
import type { BusMiddlewareFactObserver } from "../../domain/bus-middleware/types.ts";
import { ChangeColor } from "../../domain/command-bus/ChangeColor.ts";
import { ChangeColorHandler } from "../../domain/command-bus/ChangeColorHandler.ts";
import { ChangeShape } from "../../domain/command-bus/ChangeShape.ts";
import { ChangeShapeHandler } from "../../domain/command-bus/ChangeShapeHandler.ts";
import type { Command } from "../../domain/command-bus/Command.ts";
import { CommandBusClient } from "../../domain/command-bus/CommandBusClient.ts";
import type {
	PatternAction,
	PatternComponentDescriptor,
	PatternEdgeDescriptor,
} from "../types.ts";
import { type BusMiddlewareGraph, busMiddlewareComponentIds } from "./types.ts";

const BUS_SIZE = { width: 200, height: 80 };
const CARD_SIZE = { width: 180, height: 43 };
const LOGGING_SIZE = { width: 200, height: 84 };

const handlerIds = [
	busMiddlewareComponentIds.changeShapeHandler,
	busMiddlewareComponentIds.changeColorHandler,
] as const;

const components: readonly PatternComponentDescriptor[] = [
	{ id: busMiddlewareComponentIds.client, type: "CommandBusClient" },
	{ id: busMiddlewareComponentIds.bus, type: "CommandBus", size: BUS_SIZE },
	{
		id: busMiddlewareComponentIds.logging,
		type: "Middleware",
		size: LOGGING_SIZE,
		below: busMiddlewareComponentIds.bus,
	},
	...handlerIds.map((id) => ({ id, type: "CommandHandler", size: CARD_SIZE })),
];

const edges: readonly PatternEdgeDescriptor[] = [
	{
		id: "client-to-bus",
		source: busMiddlewareComponentIds.client,
		target: busMiddlewareComponentIds.bus,
	},
	...[busMiddlewareComponentIds.logging, ...handlerIds].map((id) => ({
		id: `bus-to-${id}`,
		source: busMiddlewareComponentIds.bus,
		target: id,
	})),
];

export function createBusMiddlewareGraph(
	observe: BusMiddlewareFactObserver,
): BusMiddlewareGraph {
	const bus = new MiddlewareCommandBus<void>(
		[new LoggingMiddleware<void>(observe)],
		observe,
	);
	bus.register(new ChangeShapeHandler());
	bus.register(new ChangeColorHandler());

	return { client: new CommandBusClient(bus, observe), components, edges };
}

function createAction(command: Command): PatternAction<BusMiddlewareGraph> {
	return { execute: ({ client }) => client.dispatch(command) };
}

export const busMiddlewareActions = {
	changeShape: createAction(new ChangeShape("item-1", "circle")),
	changeColor: createAction(new ChangeColor("item-1", "teal")),
};
