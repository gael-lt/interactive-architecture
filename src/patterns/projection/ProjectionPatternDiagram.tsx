import type { ProjectionFact } from "../../domain/projection/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { FindItemsClientNode } from "./FindItemsClientNode.tsx";
import { ItemPublisherNode } from "./ItemPublisherNode.tsx";
import {
	getProjectionExplanation,
	projectionActions,
	projectionDefinition,
} from "./index.ts";
import { ProjectionNode } from "./ProjectionNode.tsx";
import { projectionPatternIntro } from "./ProjectionPatternIntro.tsx";
import { describeItems } from "./projectionExplanations.tsx";
import { ReadModelNode } from "./ReadModelNode.tsx";
import {
	type ProjectionEvent,
	type ProjectionGraph,
	type ProjectionSceneState,
	type ProjectionSnapshot,
	projectionComponentIds,
} from "./types.ts";

const nodeTypes = {
	ItemPublisher: ItemPublisherNode,
	FindItemsClient: FindItemsClientNode,
	Projection: ProjectionNode,
	ReadModel: ReadModelNode,
};

const config: PatternConfig<
	ProjectionGraph,
	ProjectionFact,
	ProjectionEvent,
	ProjectionSnapshot,
	ProjectionSceneState
> = {
	definition: projectionDefinition,
	nodeTypes,
	intro: projectionPatternIntro,
	getExplanation: getProjectionExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const { foundItemIds, groups } = sceneState;
		const disabled = !canStartAction;

		switch (componentId) {
			case projectionComponentIds.publisher:
				return {
					disabled,
					onChange: (id: ItemId, color: Color) =>
						startAction(projectionActions.changeColor(id, color)),
				};
			case projectionComponentIds.findClient:
				return {
					disabled,
					result: foundItemIds ? describeItems(foundItemIds) : "No result",
					onFind: (color: Color) =>
						startAction(projectionActions.findItems(color)),
				};
			case projectionComponentIds.readModel:
				return {
					rows: groups.map(({ color, itemIds }) => ({
						id: color,
						value: describeItems(itemIds),
					})),
				};
			default:
				return {};
		}
	},
};

export function ProjectionPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
