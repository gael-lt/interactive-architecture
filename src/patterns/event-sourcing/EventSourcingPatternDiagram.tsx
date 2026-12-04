import type { EventSourcingFact } from "../../domain/event-sourcing/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { ItemPublisherNode } from "../projection/ItemPublisherNode.tsx";
import { RepositoryNode } from "../repository/RepositoryNode.tsx";
import { eventSourcingPatternIntro } from "./EventSourcingPatternIntro.tsx";
import { EventStoreNode } from "./EventStoreNode.tsx";
import {
	eventSourcingActions,
	eventSourcingDefinition,
	getEventSourcingExplanation,
} from "./index.ts";
import { ReadPastItemClientNode } from "./ReadPastItemClientNode.tsx";
import {
	type EventSourcingEvent,
	type EventSourcingGraph,
	type EventSourcingSceneState,
	type EventSourcingSnapshot,
	eventSourcingComponentIds,
} from "./types.ts";

const nodeTypes = {
	ChangeColorClient: ItemPublisherNode,
	ReadItemClient: ReadPastItemClientNode,
	Repository: RepositoryNode,
	EventStore: EventStoreNode,
};

const config: PatternConfig<
	EventSourcingGraph,
	EventSourcingFact,
	EventSourcingEvent,
	EventSourcingSnapshot,
	EventSourcingSceneState
> = {
	definition: eventSourcingDefinition,
	nodeTypes,
	intro: eventSourcingPatternIntro,
	getExplanation: getEventSourcingExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const disabled = !canStartAction;
		const { events, lastResult } = sceneState;

		switch (componentId) {
			case eventSourcingComponentIds.changeClient:
				return {
					disabled,
					onChange: (id: ItemId, color: Color) =>
						startAction(eventSourcingActions.changeColor(id, color)),
				};
			case eventSourcingComponentIds.readClient:
				return {
					disabled,
					positions: events.map((_, index) => index + 1),
					result: lastResult,
					onRead: (id: ItemId, lastPosition?: number) =>
						startAction(eventSourcingActions.readItem(id, lastPosition)),
				};
			case eventSourcingComponentIds.store:
				return { events };
			default:
				return {};
		}
	},
};

export function EventSourcingPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
