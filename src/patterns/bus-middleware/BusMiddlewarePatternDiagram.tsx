import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { CommandBusClientNode } from "../command-bus/CommandBusClientNode.tsx";
import { CommandBusNode } from "../command-bus/CommandBusNode.tsx";
import { CommandHandlerNode } from "../command-bus/CommandHandlerNode.tsx";
import { busMiddlewarePatternIntro } from "./BusMiddlewarePatternIntro.tsx";
import {
	busMiddlewareActions,
	busMiddlewareDefinition,
	getBusMiddlewareExplanation,
} from "./index.ts";
import { MiddlewareNode } from "./MiddlewareNode.tsx";
import { findRecentLogs } from "./recentLogs.ts";
import {
	type BusMiddlewareEvent,
	type BusMiddlewareGraph,
	type BusMiddlewareSceneState,
	busMiddlewareComponentIds,
} from "./types.ts";

const config: PatternConfig<
	BusMiddlewareGraph,
	BusMiddlewareFact,
	BusMiddlewareEvent,
	null,
	BusMiddlewareSceneState
> = {
	definition: busMiddlewareDefinition,
	nodeTypes: {
		CommandBusClient: CommandBusClientNode,
		CommandBus: CommandBusNode,
		Middleware: MiddlewareNode,
		CommandHandler: CommandHandlerNode,
	},
	intro: busMiddlewarePatternIntro,
	getExplanation: getBusMiddlewareExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		if (componentId === busMiddlewareComponentIds.logging) {
			return { logs: findRecentLogs(sceneState.history, componentId) };
		}
		if (componentId !== busMiddlewareComponentIds.client) {
			return {};
		}

		return {
			disabled: !canStartAction,
			onChangeShape: () => startAction(busMiddlewareActions.changeShape),
			onChangeColor: () => startAction(busMiddlewareActions.changeColor),
		};
	},
};

export function BusMiddlewarePatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
