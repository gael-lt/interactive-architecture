import type { RepositoryFact } from "../../domain/repository/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { ReadItemClientNode } from "../transaction-script/ReadItemClientNode.tsx";
import { UpdateItemClientNode } from "../transaction-script/UpdateItemClientNode.tsx";
import { ItemDatabaseNode } from "./ItemDatabaseNode.tsx";
import {
	getRepositoryExplanation,
	repositoryActions,
	repositoryDefinition,
} from "./index.ts";
import { RepositoryNode } from "./RepositoryNode.tsx";
import { repositoryPatternIntro } from "./RepositoryPatternIntro.tsx";
import {
	type RepositoryEvent,
	type RepositoryGraph,
	type RepositorySceneState,
	type RepositorySnapshot,
	repositoryComponentIds,
} from "./types.ts";

const nodeTypes = {
	UpdateItemClient: UpdateItemClientNode,
	ReadItemClient: ReadItemClientNode,
	Repository: RepositoryNode,
	ItemDatabase: ItemDatabaseNode,
};

const config: PatternConfig<
	RepositoryGraph,
	RepositoryFact,
	RepositoryEvent,
	RepositorySnapshot,
	RepositorySceneState
> = {
	definition: repositoryDefinition,
	nodeTypes,
	intro: repositoryPatternIntro,
	getExplanation: getRepositoryExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const disabled = !canStartAction;

		switch (componentId) {
			case repositoryComponentIds.updateClient:
				return {
					disabled,
					onUpdate: (id: ItemId, shape: Shape, color: Color) =>
						startAction(repositoryActions.updateItem({ id, shape, color })),
				};
			case repositoryComponentIds.readClient:
				return {
					disabled,
					lastResult: sceneState.lastResult,
					onRead: (id: ItemId) => startAction(repositoryActions.readItem(id)),
				};
			case repositoryComponentIds.database:
				return { rows: sceneState.rows };
			default:
				return {};
		}
	},
};

export function RepositoryPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
