import type { DomainModelFact } from "../../domain/domain-model/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptDomainModelFacts } from "./domainModelAdapter.ts";
import {
	captureDomainModelSnapshot,
	createDomainModelGraph,
} from "./domainModelScenario.ts";
import { projectDomainModelScene } from "./domainModelSceneState.ts";
import type {
	DomainModelEvent,
	DomainModelGraph,
	DomainModelSceneState,
	DomainModelSnapshot,
} from "./types.ts";

export const domainModelDefinition: PatternDefinition<
	DomainModelGraph,
	DomainModelFact,
	DomainModelEvent,
	DomainModelSnapshot,
	DomainModelSceneState
> = {
	createGraph: createDomainModelGraph,
	captureInitialSnapshot: captureDomainModelSnapshot,
	adapt: adaptDomainModelFacts,
	project: projectDomainModelScene,
};

export { getDomainModelExplanation } from "./domainModelExplanations.tsx";
export { domainModelActions } from "./domainModelScenario.ts";
