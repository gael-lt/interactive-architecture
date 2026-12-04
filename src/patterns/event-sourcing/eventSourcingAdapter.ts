import type { EventSourcingFact } from "../../domain/event-sourcing/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type EventSourcingEvent, eventSourcingComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptEventSourcingFacts(
	facts: readonly EventSourcingFact[],
	context: RecordingContext,
): readonly EventSourcingEvent[] {
	const clientId = findClientId(facts);
	const createId = (index: number) =>
		`${context.actionId}.${context.firstSequence + index}.${facts[index].kind}`;

	return facts.map((fact, index) => ({
		id: createId(index),
		sequence: context.firstSequence + index,
		time: context.startTime + index * STEP_DURATION,
		duration: STEP_DURATION,
		kind: fact.kind,
		subjectIds: getSubjectIds(fact, clientId),
		payload: structuredClone(fact),
		causedBy: index > 0 ? createId(index - 1) : undefined,
		explanationId: `event-sourcing.${fact.kind}`,
	}));
}

function findClientId(facts: readonly EventSourcingFact[]): string {
	const request = facts.find((fact) => fact.kind === "RequestSent");
	if (!request) {
		throw new Error("An event sourcing action must start with a request");
	}
	return request.clientId;
}

function getSubjectIds(
	{ kind }: EventSourcingFact,
	clientId: string,
): readonly string[] {
	const { repository, store } = eventSourcingComponentIds;

	switch (kind) {
		case "RequestSent":
			return [clientId, repository];
		case "RequestReceived":
		case "ChangeDescribed":
		case "EventsReplayed":
			return [repository];
		case "StoreAsked":
			return [repository, store];
		case "EventAppended":
		case "EventsRead":
			return [store, repository];
		case "ResponseReturned":
			return [repository, clientId];
		case "ChangeConfirmed":
		case "ItemReceived":
			return [clientId];
	}
}
