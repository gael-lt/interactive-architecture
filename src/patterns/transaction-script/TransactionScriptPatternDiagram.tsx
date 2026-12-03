import type { Color } from "../../domain/shared/Color.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import type { TransactionScriptFact } from "../../domain/transaction-script/types.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { DatabaseNode } from "./DatabaseNode.tsx";
import {
	getTransactionScriptExplanation,
	transactionScriptActions,
	transactionScriptDefinition,
} from "./index.ts";
import { ReadItemClientNode } from "./ReadItemClientNode.tsx";
import { ReadItemControllerNode } from "./ReadItemControllerNode.tsx";
import { transactionScriptPatternIntro } from "./TransactionScriptPatternIntro.tsx";
import {
	type TransactionScriptEvent,
	type TransactionScriptGraph,
	type TransactionScriptSceneState,
	type TransactionScriptSnapshot,
	transactionScriptComponentIds,
} from "./types.ts";
import { UpdateItemClientNode } from "./UpdateItemClientNode.tsx";
import { UpdateItemControllerNode } from "./UpdateItemControllerNode.tsx";

const nodeTypes = {
	UpdateItemClient: UpdateItemClientNode,
	ReadItemClient: ReadItemClientNode,
	UpdateItemController: UpdateItemControllerNode,
	ReadItemController: ReadItemControllerNode,
	Database: DatabaseNode,
};

const config: PatternConfig<
	TransactionScriptGraph,
	TransactionScriptFact,
	TransactionScriptEvent,
	TransactionScriptSnapshot,
	TransactionScriptSceneState
> = {
	definition: transactionScriptDefinition,
	nodeTypes,
	intro: transactionScriptPatternIntro,
	getExplanation: getTransactionScriptExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const disabled = !canStartAction;

		switch (componentId) {
			case transactionScriptComponentIds.updateClient:
				return {
					disabled,
					onUpdate: (id: ItemId, shape: Shape, color: Color) =>
						startAction(transactionScriptActions.updateItem(id, shape, color)),
				};
			case transactionScriptComponentIds.readClient:
				return {
					disabled,
					lastResult: sceneState.lastResult,
					onRead: (id: ItemId) =>
						startAction(transactionScriptActions.readItem(id)),
				};
			case transactionScriptComponentIds.database:
				return { items: sceneState.items };
			default:
				return {};
		}
	},
};

export function TransactionScriptPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
