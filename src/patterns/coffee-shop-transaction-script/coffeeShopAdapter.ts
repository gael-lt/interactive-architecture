import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type CoffeeShopEvent, coffeeShopComponentIds } from "./types.ts";

const STEP_DURATION = 500;

export function adaptCoffeeShopFacts(
	facts: readonly CoffeeShopFact[],
	context: RecordingContext,
): readonly CoffeeShopEvent[] {
	const request = findRequest(facts);
	const createId = (index: number) =>
		`${context.actionId}.${context.firstSequence + index}.${facts[index].kind}`;

	return facts.map((fact, index) => ({
		id: createId(index),
		sequence: context.firstSequence + index,
		time: context.startTime + index * STEP_DURATION,
		duration: STEP_DURATION,
		kind: fact.kind,
		subjectIds: getSubjectIds(fact, request, facts[index - 1]),
		payload: structuredClone(fact),
		causedBy: index > 0 ? createId(index - 1) : undefined,
		explanationId: `coffee-shop-transaction-script.${fact.kind}`,
	}));
}

type RequestSent = Extract<CoffeeShopFact, { kind: "RequestSent" }>;

function findRequest(facts: readonly CoffeeShopFact[]): RequestSent {
	const request = facts.find((fact) => fact.kind === "RequestSent");
	if (!request) {
		throw new Error("A coffee shop action must start with a request");
	}
	return request;
}

function getSubjectIds(
	fact: CoffeeShopFact,
	{ clientId, controllerId }: RequestSent,
	previousFact: CoffeeShopFact | undefined,
): readonly string[] {
	switch (fact.kind) {
		case "RequestSent":
			return [clientId, controllerId];
		case "RequestReceived":
		case "DecisionMade":
			return [controllerId];
		case "OrderMapped":
			return [fact.mapperId];
		case "RepositoryCalled":
			return [coffeeShopComponentIds.repository];
		case "RowRequested":
			return [
				coffeeShopComponentIds.repository,
				coffeeShopComponentIds.database,
			];
		case "RepositoryAnswered":
			return [coffeeShopComponentIds.repository, controllerId];
		case "CollaboratorAsked":
			return [controllerId, fact.collaboratorId];
		case "OrderRead":
		case "OrdersFound":
		case "OrderSaved":
			return [
				coffeeShopComponentIds.database,
				previousFact?.kind === "RowRequested"
					? coffeeShopComponentIds.repository
					: controllerId,
			];
		case "OrderDecided":
			return [coffeeShopComponentIds.order, controllerId];
		case "CustomerNotified":
			return [coffeeShopComponentIds.notifier, controllerId];
		case "ResponseReturned":
			return [controllerId, clientId];
		case "ResponseReceived":
			return [clientId];
	}
}
