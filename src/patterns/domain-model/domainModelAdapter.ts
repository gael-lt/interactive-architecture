import type { DomainModelFact } from "../../domain/domain-model/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type DomainModelEvent, domainModelComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptDomainModelFacts(
	facts: readonly DomainModelFact[],
	context: RecordingContext,
): readonly DomainModelEvent[] {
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
		explanationId: `domain-model.${fact.kind}`,
	}));
}

function findClientId(facts: readonly DomainModelFact[]): string {
	const request = facts.find((fact) => fact.kind === "ChangeRequested");
	if (!request) {
		throw new Error("A domain model action must start with a request");
	}
	return request.clientId;
}

function getSubjectIds(
	fact: DomainModelFact,
	clientId: string,
): readonly string[] {
	switch (fact.kind) {
		case "ChangeRequested":
			return [clientId, domainModelComponentIds.item];
		case "ChangeReceived":
		case "RuleChecked":
		case "ItemChanged":
			return [domainModelComponentIds.item];
		case "ChangeAnswered":
			return [domainModelComponentIds.item, clientId];
		case "AnswerReceived":
			return [clientId];
	}
}
