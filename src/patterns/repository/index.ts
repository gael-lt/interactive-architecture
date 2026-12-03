import type { RepositoryFact } from "../../domain/repository/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptRepositoryFacts } from "./repositoryAdapter.ts";
import {
	captureRepositorySnapshot,
	createRepositoryGraph,
} from "./repositoryScenario.ts";
import { projectRepositoryScene } from "./repositorySceneState.ts";
import type {
	RepositoryEvent,
	RepositoryGraph,
	RepositorySceneState,
	RepositorySnapshot,
} from "./types.ts";

export const repositoryDefinition: PatternDefinition<
	RepositoryGraph,
	RepositoryFact,
	RepositoryEvent,
	RepositorySnapshot,
	RepositorySceneState
> = {
	createGraph: createRepositoryGraph,
	captureInitialSnapshot: captureRepositorySnapshot,
	adapt: adaptRepositoryFacts,
	project: projectRepositoryScene,
};

export { getRepositoryExplanation } from "./repositoryExplanations.tsx";
export { repositoryActions } from "./repositoryScenario.ts";
