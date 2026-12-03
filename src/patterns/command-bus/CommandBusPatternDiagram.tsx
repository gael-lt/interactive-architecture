import type { CommandBusFact } from "../../domain/command-bus/types.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { CommandBusClientNode } from "./CommandBusClientNode.tsx";
import { CommandBusNode } from "./CommandBusNode.tsx";
import { commandBusPatternIntro } from "./CommandBusPatternIntro.tsx";
import { CommandHandlerNode } from "./CommandHandlerNode.tsx";
import {
	commandBusActions,
	commandBusDefinition,
	getCommandBusExplanation,
} from "./index.ts";
import {
	type CommandBusEvent,
	type CommandBusGraph,
	type CommandBusSceneState,
	type CommandBusSnapshot,
	commandBusComponentIds,
} from "./types.ts";

const nodeTypes = {
	CommandBusClient: CommandBusClientNode,
	CommandBus: CommandBusNode,
	CommandHandler: CommandHandlerNode,
};

const config: PatternConfig<
	CommandBusGraph,
	CommandBusFact,
	CommandBusEvent,
	CommandBusSnapshot,
	CommandBusSceneState
> = {
	definition: commandBusDefinition,
	nodeTypes,
	intro: commandBusPatternIntro,
	getExplanation: getCommandBusExplanation,
	getNodeData(componentId, { canStartAction, startAction }) {
		if (componentId !== commandBusComponentIds.client) {
			return {};
		}

		return {
			disabled: !canStartAction,
			onChangeShape: () => startAction(commandBusActions.changeShape),
			onChangeColor: () => startAction(commandBusActions.changeColor),
		};
	},
};

export function CommandBusPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
