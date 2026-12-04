import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { getCommandBusSubjectIds } from "../command-bus/commandBusAdapter.ts";
import { getMiddlewareSubjectIds } from "./middlewareSubjectIds.ts";
import { type BusMiddlewareEvent, busMiddlewareComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptBusMiddlewareFacts(
	facts: readonly BusMiddlewareFact[],
	context: RecordingContext,
): readonly BusMiddlewareEvent[] {
	const createId = (index: number) =>
		`${context.actionId}.${context.firstSequence + index}.${facts[index].kind}`;

	return facts.map((fact, index) => ({
		id: createId(index),
		sequence: context.firstSequence + index,
		time: context.startTime + index * STEP_DURATION,
		duration: STEP_DURATION,
		kind: fact.kind,
		subjectIds: getSubjectIds(fact),
		payload: fact,
		causedBy: index > 0 ? createId(index - 1) : undefined,
		explanationId: `bus-middleware.${fact.kind}`,
	}));
}

function getSubjectIds(fact: BusMiddlewareFact): readonly string[] {
	switch (fact.kind) {
		case "PipelineStarted":
		case "MiddlewareCalled":
		case "MiddlewareContinued":
		case "MiddlewareResumed":
		case "MiddlewareReturned":
			return getMiddlewareSubjectIds(fact, busMiddlewareComponentIds.bus);
		default:
			return getCommandBusSubjectIds(fact);
	}
}
