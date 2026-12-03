import type { DomainModelFact } from "../../domain/domain-model/types.ts";
import type { Color } from "../../domain/shared/Color.ts";
import type { Shape } from "../../domain/shared/Shape.ts";
import {
	ArchitecturePatternDiagram,
	type PatternConfig,
} from "../../visualization/ArchitecturePatternDiagram.tsx";
import { AggregateNode } from "./AggregateNode.tsx";
import { ChangeColorClientNode } from "./ChangeColorClientNode.tsx";
import { ChangeShapeClientNode } from "./ChangeShapeClientNode.tsx";
import { domainModelPatternIntro } from "./DomainModelPatternIntro.tsx";
import {
	domainModelActions,
	domainModelDefinition,
	getDomainModelExplanation,
} from "./index.ts";
import { describeAnswer, describeItem } from "./itemAnswer.ts";
import { itemRule } from "./itemRule.ts";
import {
	type DomainModelEvent,
	type DomainModelGraph,
	type DomainModelSceneState,
	type DomainModelSnapshot,
	domainModelComponentIds,
} from "./types.ts";

const nodeTypes = {
	ChangeShapeClient: ChangeShapeClientNode,
	ChangeColorClient: ChangeColorClientNode,
	Aggregate: AggregateNode,
};

const config: PatternConfig<
	DomainModelGraph,
	DomainModelFact,
	DomainModelEvent,
	DomainModelSnapshot,
	DomainModelSceneState
> = {
	definition: domainModelDefinition,
	nodeTypes,
	intro: domainModelPatternIntro,
	getExplanation: getDomainModelExplanation,
	getNodeData(componentId, { canStartAction, sceneState, startAction }) {
		const { item, lastAnswer } = sceneState;
		const clientData = {
			disabled: !canStartAction,
			answer:
				lastAnswer?.clientId === componentId
					? describeAnswer(lastAnswer.answer)
					: null,
		};

		switch (componentId) {
			case domainModelComponentIds.shapeClient:
				return {
					...clientData,
					onChange: (shape: Shape) =>
						startAction(domainModelActions.changeShape(shape)),
				};
			case domainModelComponentIds.colorClient:
				return {
					...clientData,
					onChange: (color: Color) =>
						startAction(domainModelActions.changeColor(color)),
				};
			default:
				return { state: describeItem(item), rule: itemRule };
		}
	},
};

export function DomainModelPatternDiagram() {
	return <ArchitecturePatternDiagram config={config} />;
}
