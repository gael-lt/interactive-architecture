import type { EventBusFact } from "../../domain/event-bus/types.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { EventBusClientNode } from "./EventBusClientNode.tsx";
import { EventBusNode } from "./EventBusNode.tsx";
import { eventPatternIntro } from "./EventBusPatternIntro.tsx";
import {
	eventBusActions,
	eventBusDefinition,
	getEventBusExplanation,
} from "./index.ts";
import { SubscriberNode } from "./SubscriberNode.tsx";
import {
	type EventBusEvent,
	type EventBusGraph,
	type EventBusSceneState,
	type EventBusSnapshot,
	eventBusComponentIds,
} from "./types.ts";

const nodeTypes = {
	EventBusClient: EventBusClientNode,
	EventBus: EventBusNode,
	Subscriber: SubscriberNode,
};

const config: PatternConfig<
	EventBusGraph,
	EventBusFact,
	EventBusEvent,
	EventBusSnapshot,
	EventBusSceneState
> = {
	definition: eventBusDefinition,
	nodeTypes,
	intro: eventPatternIntro,
	getExplanation: getEventBusExplanation,
	getNodeData(componentId, { canStartAction, startAction }) {
		if (componentId !== eventBusComponentIds.client) {
			return {};
		}

		return {
			disabled: !canStartAction,
			onShapeHasChanged: () => startAction(eventBusActions.shapeHasChanged),
			onColorHasChanged: () => startAction(eventBusActions.colorHasChanged),
		};
	},
};

export function EventBusPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
