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
			{
				...request,
				busId: findBusId(facts.slice(0, index + 1)),
				workerId: findWorkerId(facts.slice(0, index), request),
			},
			facts[index - 1],
		),
		payload: structuredClone(fact),
		causedBy: index > 0 ? createId(index - 1) : undefined,
		explanationId: `coffee-shop-transaction-script.${fact.kind}`,
	}));
}

type RequestSent = Extract<CoffeeShopFact, { kind: "RequestSent" }>;

type Participants = Pick<RequestSent, "clientId" | "controllerId"> & {
	readonly busId: string;
	readonly workerId: string;
};

function findRequest(facts: readonly CoffeeShopFact[]): RequestSent {
	const request = facts.find((fact) => fact.kind === "RequestSent");
	if (!request) {
		throw new Error("A coffee shop action must start with a request");
	}
	return request;
}

function findBusId(facts: readonly CoffeeShopFact[]): string {
	return facts.some(({ kind }) => kind === "QueryReceived")
		? coffeeShopComponentIds.queryBus
		: coffeeShopComponentIds.commandBus;
}

function findWorkerId(
	previousFacts: readonly CoffeeShopFact[],
	{ controllerId }: RequestSent,
): string {
	const lastHandover = previousFacts.findLast(
		({ kind }) =>
			kind === "CommandRouted" ||
			kind === "CommandHandled" ||
			kind === "QueryRouted" ||
			kind === "QueryAnswered" ||
			kind === "ReactionStarted" ||
			kind === "SubscriberDelivered",
	);
	if (
		lastHandover?.kind === "CommandRouted" ||
		lastHandover?.kind === "QueryRouted"
	) {
		return lastHandover.handlerId;
	}
	if (lastHandover?.kind === "ReactionStarted") {
		return lastHandover.subscriberId;
	}
	return findRunningMiddlewareId(previousFacts) ?? controllerId;
}

function findRunningMiddlewareId(
	previousFacts: readonly CoffeeShopFact[],
): string | undefined {
	const finishedIds = previousFacts.flatMap((fact) =>
		fact.kind === "MiddlewareReturned" ? [fact.middlewareId] : [],
	);
	return previousFacts
		.flatMap((fact) =>
			fact.kind === "MiddlewareCalled" ? [fact.middlewareId] : [],
		)
		.findLast((id) => !finishedIds.includes(id));
}

function getSubjectIds(
	fact: CoffeeShopFact,
	{ clientId, controllerId, busId, workerId }: Participants,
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
		case "QueryDispatched":
			return [controllerId, coffeeShopComponentIds.queryBus];
		case "CommandReceived":
		case "QueryReceived":
		case "HandlerSelected":
			return [busId];
		case "PipelineStarted":
		case "MiddlewareCalled":
		case "MiddlewareContinued":
		case "MiddlewareResumed":
		case "MiddlewareReturned":
			return getMiddlewareSubjectIds(fact, coffeeShopComponentIds.commandBus);
		case "QueryPipelineStarted":
			return [coffeeShopComponentIds.queryBus];
		case "QueryMiddlewareCalled":
		case "QueryMiddlewareResumed":
			return [coffeeShopComponentIds.queryBus, fact.middlewareId];
		case "QueryMiddlewareContinued":
		case "QueryMiddlewareReturned":
			return [fact.middlewareId, coffeeShopComponentIds.queryBus];
		case "TransactionStarted":
		case "TransactionCommitted":
		case "TransactionRolledBack":
			return [coffeeShopComponentIds.database, workerId];
		case "CommandRouted":
		case "QueryRouted":
			return [busId, fact.handlerId];
		case "CommandHandled":
		case "QueryAnswered":
			return [fact.handlerId, busId];
		case "CommandConfirmed":
		case "QueryResultReturned":
			return [busId, controllerId];
		case "ConfirmationReceived":
		case "QueryResultReceived":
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
		case "CustomersFound":
		case "OrderSaved":
			return [
				coffeeShopComponentIds.database,
				previousFact?.kind === "RowRequested"
					? coffeeShopComponentIds.repository
					: workerId,
			];
		case "EventsRead":
		case "EventsAppended":
			return [
				coffeeShopComponentIds.database,
				coffeeShopComponentIds.repository,
			];
		case "OrderDecided":
			return [coffeeShopComponentIds.order, workerId];
		case "EventPublished":
			return [
				coffeeShopComponentIds.publishingMiddleware,
				coffeeShopComponentIds.eventBus,
			];
		case "EventReceived":
		case "SubscribersSelected":
			return [coffeeShopComponentIds.eventBus];
		case "EventBroadcast":
			return [coffeeShopComponentIds.eventBus, ...fact.subscriberIds];
		case "ReactionStarted":
			return [fact.subscriberId];
		case "SubscriberDelivered":
			return [fact.subscriberId, coffeeShopComponentIds.eventBus];
		case "PublicationReturned":
			return [
				coffeeShopComponentIds.eventBus,
				coffeeShopComponentIds.publishingMiddleware,
			];
		case "PublicationCompleted":
			return [coffeeShopComponentIds.publishingMiddleware];
		case "ReadModelChanged":
		case "ReadModelRead":
			return [coffeeShopComponentIds.database, workerId];
		case "CustomerNotified":
			return [coffeeShopComponentIds.notifier, workerId];
		case "ResponseReturned":
			return [controllerId, clientId];
		case "ResponseReceived":
			return [clientId];
	}
}
