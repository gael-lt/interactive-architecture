import type { ProjectionFact } from "../../domain/projection/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type ProjectionEvent, projectionComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptProjectionFacts(
	facts: readonly ProjectionFact[],
	context: RecordingContext,
): readonly ProjectionEvent[] {
	const createId = (index: number) =>
		`${context.actionId}.${context.firstSequence + index}.${facts[index].kind}`;

	return facts.map((fact, index) => ({
		id: createId(index),
		sequence: context.firstSequence + index,
		time: context.startTime + index * STEP_DURATION,
		duration: STEP_DURATION,
		kind: fact.kind,
		subjectIds: getSubjectIds(fact),
		payload: structuredClone(fact),
		causedBy: index > 0 ? createId(index - 1) : undefined,
		explanationId: `projection.${fact.kind}`,
	}));
}

function getSubjectIds({ kind }: ProjectionFact): readonly string[] {
	const { publisher, findClient, projection, readModel } =
		projectionComponentIds;

	switch (kind) {
		case "EventPublished":
			return [publisher, projection];
		case "EventReceived":
		case "EventTranslated":
			return [projection];
		case "ChangeRequested":
			return [projection, readModel];
		case "ItemMoved":
			return [readModel, projection];
		case "EventProjected":
			return [projection, publisher];
		case "PublicationCompleted":
			return [publisher];
		case "ItemsRequested":
			return [findClient, readModel];
		case "ItemsFound":
			return [readModel, findClient];
		case "ItemsReceived":
			return [findClient];
	}
}
