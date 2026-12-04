import type { FindItemsClient } from "../../domain/projection/FindItemsClient.ts";
import type { ItemPublisher } from "../../domain/projection/ItemPublisher.ts";
import type { ItemsByColorReadModel } from "../../domain/projection/ItemsByColorReadModel.ts";
import type {
	ColorGroup,
	ProjectionFact,
} from "../../domain/projection/types.ts";
import type { ItemId } from "../../domain/shared/ItemId.ts";
import type { SemanticEvent } from "../../simulation/types.ts";
import type { PatternGraph, PatternSceneState } from "../types.ts";

export const projectionComponentIds = {
	publisher: "ItemPublisher",
	findClient: "FindItemsClient",
	projection: "ItemsByColorProjection",
	readModel: "ItemsByColorReadModel",
} as const;

export type ProjectionEvent = SemanticEvent<
	ProjectionFact["kind"],
	ProjectionFact
>;

export interface ProjectionSnapshot {
	readonly groups: readonly ColorGroup[];
	readonly foundItemIds: readonly ItemId[] | null;
}

export type ProjectionSceneState = PatternSceneState<ProjectionEvent> &
	ProjectionSnapshot;

export interface ProjectionGraph extends PatternGraph {
	readonly publisher: ItemPublisher;
	readonly findClient: FindItemsClient;
	readonly readModel: ItemsByColorReadModel;
}
