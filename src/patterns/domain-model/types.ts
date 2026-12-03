import type { ChangeColorClient } from "../../domain/domain-model/ChangeColorClient.ts";
import type { ChangeShapeClient } from "../../domain/domain-model/ChangeShapeClient.ts";
import type { Item } from "../../domain/domain-model/Item.ts";
import type {
	DomainModelFact,
	ItemAnswer,
	ItemState,
} from "../../domain/domain-model/types.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const domainModelComponentIds = {
	shapeClient: "ChangeShapeClient",
	colorClient: "ChangeColorClient",
	item: "Item",
} as const;

export type DomainModelEvent = SemanticEvent<
	DomainModelFact["kind"],
	DomainModelFact
>;

export interface ClientAnswer {
	readonly clientId: string;
	readonly answer: ItemAnswer;
}

export interface DomainModelSnapshot {
	readonly item: ItemState;
	readonly lastAnswer: ClientAnswer | null;
}

export type DomainModelSceneState = PatternSceneState<DomainModelEvent> &
	DomainModelSnapshot;

export interface DomainModelGraph extends PatternGraph {
	readonly shapeClient: ChangeShapeClient;
	readonly colorClient: ChangeColorClient;
	readonly item: Item;
}
