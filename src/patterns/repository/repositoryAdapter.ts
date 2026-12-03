import type { RepositoryFact } from "../../domain/repository/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type RepositoryEvent, repositoryComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptRepositoryFacts(
	facts: readonly RepositoryFact[],
	context: RecordingContext,
): readonly RepositoryEvent[] {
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
		explanationId: `repository.${fact.kind}`,
	}));
}

function findClientId(facts: readonly RepositoryFact[]): string {
	const request = facts.find((fact) => fact.kind === "RequestSent");
	if (!request) {
		throw new Error("A repository action must start with a request");
	}
	return request.clientId;
}

function getSubjectIds(
	fact: RepositoryFact,
	clientId: string,
): readonly string[] {
	const { repository, database } = repositoryComponentIds;

	switch (fact.kind) {
		case "RequestSent":
			return [clientId, repository];
		case "RequestReceived":
		case "ItemMapped":
			return [repository];
		case "RowRequested":
			return [repository, database];
		case "RowRead":
		case "RowSaved":
			return [database, repository];
		case "ResponseReturned":
			return [repository, clientId];
		case "ItemReceived":
		case "SaveConfirmed":
			return [clientId];
	}
}
