import type { QueryBusFact } from "../../domain/query-bus/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type QueryBusEvent, queryBusComponentIds } from "./types.ts";

export const QUERY_BUS_STEP_DURATION = 500;

export function adaptQueryBusFacts(
	facts: readonly QueryBusFact[],
	context: RecordingContext,
): readonly QueryBusEvent[] {
	let previousEventId: string | undefined;

	return facts.map((fact, index) => {
		const sequence = context.firstSequence + index;
		const id = `${context.actionId}.${sequence}.${fact.kind}`;
		const event: QueryBusEvent = {
			id,
			sequence,
			time: context.startTime + index * QUERY_BUS_STEP_DURATION,
			duration: QUERY_BUS_STEP_DURATION,
			kind: fact.kind,
			subjectIds: getSubjectIds(fact),
			payload: fact,
			causedBy: previousEventId,
			explanationId: `query-bus.${fact.kind}`,
		};
		previousEventId = id;
		return event;
	});
}

function getSubjectIds(fact: QueryBusFact): readonly string[] {
	switch (fact.kind) {
		case "QueryDispatched":
			return [queryBusComponentIds.client, queryBusComponentIds.bus];
		case "QueryReceived":
		case "HandlerSelected":
			return [queryBusComponentIds.bus];
		case "QueryRouted":
			return [queryBusComponentIds.bus, fact.handlerId];
		case "QueryAnswered":
			return [fact.handlerId, queryBusComponentIds.bus];
		case "QueryResultReturned":
			return [queryBusComponentIds.bus, queryBusComponentIds.client];
		case "QueryResultReceived":
			return [queryBusComponentIds.client];
	}
}
