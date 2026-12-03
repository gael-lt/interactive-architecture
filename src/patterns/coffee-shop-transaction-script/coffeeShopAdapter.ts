import type { CoffeeShopFact } from "../../domain/coffee-shop-transaction-script/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { getMiddlewareSubjectIds } from "../bus-middleware/middlewareSubjectIds.ts";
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
		subjectIds: getSubjectIds(
			fact,
			request,
			findWorkerId(facts.slice(0, index), request),
			facts[index - 1],
		),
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

function findWorkerId(
	previousFacts: readonly CoffeeShopFact[],
	{ controllerId }: RequestSent,
): string {
	const lastHandover = previousFacts.findLast(
		({ kind }) => kind === "CommandRouted" || kind === "CommandHandled",
	);
	if (lastHandover?.kind === "CommandRouted") {
		return lastHandover.handlerId;
	}
	const innermostMiddleware = previousFacts.findLast(
		(fact) => fact.kind === "MiddlewareCalled",
	);
	return innermostMiddleware?.middlewareId ?? controllerId;
}

function getSubjectIds(
	fact: CoffeeShopFact,
	{ clientId, controllerId }: RequestSent,
	workerId: string,
	previousFact: CoffeeShopFact | undefined,
): readonly string[] {
	switch (fact.kind) {
		case "RequestSent":
			return [clientId, controllerId];
		case "RequestReceived":
		case "DecisionMade":
			return [workerId];
		case "CommandDispatched":
			return [controllerId, coffeeShopComponentIds.commandBus];
		case "CommandReceived":
		case "HandlerSelected":
			return [coffeeShopComponentIds.commandBus];
		case "PipelineStarted":
		case "MiddlewareCalled":
		case "MiddlewareContinued":
		case "MiddlewareReturned":
			return getMiddlewareSubjectIds(fact, coffeeShopComponentIds.commandBus);
		case "TransactionStarted":
		case "TransactionCommitted":
		case "TransactionRolledBack":
			return [coffeeShopComponentIds.database, workerId];
		case "CommandRouted":
			return [coffeeShopComponentIds.commandBus, fact.handlerId];
		case "CommandHandled":
			return [fact.handlerId, coffeeShopComponentIds.commandBus];
		case "CommandConfirmed":
			return [coffeeShopComponentIds.commandBus, controllerId];
		case "ConfirmationReceived":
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
			return [coffeeShopComponentIds.repository, workerId];
		case "CollaboratorAsked":
			return [workerId, fact.collaboratorId];
		case "OrderRead":
		case "OrdersFound":
		case "OrderSaved":
			return [
				coffeeShopComponentIds.database,
				previousFact?.kind === "RowRequested"
					? coffeeShopComponentIds.repository
					: workerId,
			];
		case "OrderDecided":
			return [coffeeShopComponentIds.order, workerId];
		case "CustomerNotified":
			return [coffeeShopComponentIds.notifier, workerId];
		case "ResponseReturned":
			return [controllerId, clientId];
		case "ResponseReceived":
			return [clientId];
	}
}
