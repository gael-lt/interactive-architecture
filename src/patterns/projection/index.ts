import type { ProjectionFact } from "../../domain/projection/types.ts";
import type { PatternDefinition } from "../types.ts";
import { adaptProjectionFacts } from "./projectionAdapter.ts";
import {
	captureProjectionSnapshot,
	createProjectionGraph,
} from "./projectionScenario.ts";
import { projectProjectionScene } from "./projectionSceneState.ts";
import type {
	ProjectionEvent,
	ProjectionGraph,
	ProjectionSceneState,
	ProjectionSnapshot,
} from "./types.ts";

export const projectionDefinition: PatternDefinition<
	ProjectionGraph,
	ProjectionFact,
	ProjectionEvent,
	ProjectionSnapshot,
	ProjectionSceneState
> = {
	createGraph: createProjectionGraph,
	captureInitialSnapshot: captureProjectionSnapshot,
	adapt: adaptProjectionFacts,
	project: projectProjectionScene,
};

export { getProjectionExplanation } from "./projectionExplanations.tsx";
export { projectionActions } from "./projectionScenario.ts";
