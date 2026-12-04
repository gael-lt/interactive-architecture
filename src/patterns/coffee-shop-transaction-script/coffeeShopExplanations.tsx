import type {
	OrderResult,
	ScriptResult,
} from "../../domain/coffee-shop-transaction-script/types.ts";
import type { Command } from "../../domain/command-bus/Command.ts";
import type { Event } from "../../domain/event-bus/Event.ts";
import type { Query } from "../../domain/query-bus/Query.ts";
import { describeMiddlewareStep } from "../bus-middleware/describeMiddlewareStep.tsx";
import patternsStyles from "../Explanation.module.css";
import type { Vocabulary } from "../emphasis.tsx";
import { describeEventBusStep } from "../event-bus/describeEventBusStep.tsx";
import type { PatternExplanation } from "../explanationTypes.ts";
import { describeQueryMiddlewareStep } from "../query-bus/describeQueryMiddlewareStep.tsx";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";
import { describeResult } from "./coffeeShopResult.ts";
import { statusChecks } from "./statusChecks.ts";
import { type CoffeeShopEvent, coffeeShopComponentIds } from "./types.ts";

const componentStyles: Readonly<Record<string, string | undefined>> = {
	[coffeeShopComponentIds.orderCounter]: patternsStyles.transactionClient,
	[coffeeShopComponentIds.barista]: patternsStyles.transactionClient,
	[coffeeShopComponentIds.pickupCounter]: patternsStyles.transactionClient,
	[coffeeShopComponentIds.pickupScreen]: patternsStyles.transactionClient,
	[coffeeShopComponentIds.commandBus]: patternsStyles.commandBus,
	[coffeeShopComponentIds.loggingMiddleware]: patternsStyles.middleware,
	[coffeeShopComponentIds.publishingMiddleware]: patternsStyles.middleware,
	[coffeeShopComponentIds.transactionMiddleware]: patternsStyles.middleware,
	[coffeeShopComponentIds.placeOrderHandler]: patternsStyles.commandHandler,
	[coffeeShopComponentIds.startPreparingHandler]: patternsStyles.commandHandler,
	[coffeeShopComponentIds.markReadyHandler]: patternsStyles.commandHandler,
	[coffeeShopComponentIds.pickUpHandler]: patternsStyles.commandHandler,
	[coffeeShopComponentIds.queryBus]: patternsStyles.queryBus,
	[coffeeShopComponentIds.queryLoggingMiddleware]: patternsStyles.middleware,
	[coffeeShopComponentIds.getOrderHandler]: patternsStyles.queryHandler,
	[coffeeShopComponentIds.getPickupScreenHandler]: patternsStyles.queryHandler,
	[coffeeShopComponentIds.eventBus]: patternsStyles.eventBus,
	[coffeeShopComponentIds.notifyCustomer]: patternsStyles.eventHandler,
	[coffeeShopComponentIds.pickupScreenProjection]: patternsStyles.eventHandler,
	[coffeeShopComponentIds.orderStatusProjection]: patternsStyles.eventHandler,
	[coffeeShopComponentIds.order]: patternsStyles.aggregate,
	[coffeeShopComponentIds.repository]: patternsStyles.repository,
	[coffeeShopComponentIds.notifier]: patternsStyles.eventHandler,
	[coffeeShopComponentIds.database]: patternsStyles.database,
};

const catalog: ComponentCatalog = Object.fromEntries(
	Object.values(coffeeShopComponentIds).map((id) => [
		id,
		{ name: id, className: componentStyles[id] ?? patternsStyles.controller },
	]),
);

export const coffeeShopVocabulary = createVocabulary(catalog, {
	client: patternsStyles.transactionClient,
	controller: patternsStyles.controller,
	controllers: patternsStyles.controller,
	script: patternsStyles.controller,
	scripts: patternsStyles.controller,
	command: patternsStyles.command,
	commands: patternsStyles.command,
	PlaceOrder: patternsStyles.command,
	StartPreparing: patternsStyles.command,
	MarkReady: patternsStyles.command,
	PickUp: patternsStyles.command,
	query: patternsStyles.query,
	queries: patternsStyles.query,
	GetOrder: patternsStyles.query,
	GetPickupScreen: patternsStyles.query,
	event: patternsStyles.event,
	events: patternsStyles.event,
	OrderPlaced: patternsStyles.event,
	PreparationStarted: patternsStyles.event,
	OrderMarkedReady: patternsStyles.event,
	OrderPickedUp: patternsStyles.event,
	subscriber: patternsStyles.eventHandler,
	subscribers: patternsStyles.eventHandler,
	projection: patternsStyles.eventHandler,
	projections: patternsStyles.eventHandler,
	"event store": patternsStyles.database,
	"read model": patternsStyles.database,
	"read models": patternsStyles.database,
	"event bus": patternsStyles.eventBus,
	"command bus": patternsStyles.commandBus,
	"query bus": patternsStyles.queryBus,
	bus: patternsStyles.commandBus,
	middleware: patternsStyles.middleware,
	handler: patternsStyles.commandHandler,
	handlers: patternsStyles.commandHandler,
	aggregate: patternsStyles.aggregate,
	repository: patternsStyles.repository,
	notification: patternsStyles.eventHandler,
	database: patternsStyles.database,
	row: patternsStyles.database,
	rows: patternsStyles.database,
	rule: patternsStyles.rule,
	rules: patternsStyles.rule,
	"status check": patternsStyles.rule,
	"status checks": patternsStyles.rule,
});

export const queryVocabulary: Vocabulary = {
	...coffeeShopVocabulary,
	handler: patternsStyles.queryHandler,
	handlers: patternsStyles.queryHandler,
};

const queryComponentIds: readonly string[] = [
	coffeeShopComponentIds.queryBus,
	coffeeShopComponentIds.getOrderHandler,
	coffeeShopComponentIds.getPickupScreenHandler,
];

export type StageContexts = Readonly<
	Partial<Record<CoffeeShopEvent["kind"], string>>
>;

export function getCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(event, {});
}

export function explainCoffeeShopStep(
	event: CoffeeShopEvent,
	stageContexts: StageContexts,
	decisionNote = "",
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	const step = describeStep(event, speakerId, listenerId, decisionNote);
	const vocabulary = event.subjectIds.some((id) =>
		queryComponentIds.includes(id),
	)
		? queryVocabulary
		: coffeeShopVocabulary;
	return explainStep(catalog, vocabulary, speakerId, {
		...step,
		context: stageContexts[event.kind] ?? step.context,
	});
}

function describeStep(
	{ payload: fact }: CoffeeShopEvent,
	speakerId: string,
	listenerId: string,
	decisionNote: string,
): StepText {
	switch (fact.kind) {
		case "RequestSent":
			return {
				tooltip: (
					<>
						I ask {renderComponentName(catalog, listenerId)} to {fact.purpose}.
					</>
				),
				context:
					"The client calls the controller directly. That one script handles the whole use case from start to finish.",
				summary: `asked ${listenerId} to ${fact.purpose}.`,
			};
		case "RequestReceived":
			return {
				tooltip: <>I receive the request. {fact.need}.</>,
				context:
					"The script starts. Every step of the use case is written here.",
				summary: "received the request.",
			};
		case "CommandDispatched":
		case "QueryDispatched":
			return {
				tooltip: (
					<>
						I send the {describeMessage(fact).name} to{" "}
						{renderComponentName(catalog, listenerId)}.
					</>
				),
				context:
					"The controller knows the bus and nothing else. It never learns which handler runs.",
				summary: `sent ${describeMessage(fact).type} to ${listenerId}.`,
			};
		case "CommandReceived":
		case "QueryReceived":
			return {
				tooltip: (
					<>
						I receive the {describeMessage(fact).name}. I need to find its
						handler.
					</>
				),
				context: `The bus is the single entry point for every ${describeMessage(fact).noun}.`,
				summary: `received ${describeMessage(fact).type}.`,
			};
		case "PipelineStarted":
		case "MiddlewareCalled":
		case "MiddlewareContinued":
		case "MiddlewareReturned":
			return describeMiddlewareStep(catalog, fact, listenerId);
		case "MiddlewareResumed": {
			const step = describeMiddlewareStep(catalog, fact, listenerId);
			return {
				...step,
				tooltip: (
					<>
						{step.tooltip}
						{describeCarriedEvents(fact.result)}
					</>
				),
			};
		}
		case "QueryPipelineStarted":
		case "QueryMiddlewareCalled":
		case "QueryMiddlewareContinued":
		case "QueryMiddlewareResumed":
		case "QueryMiddlewareReturned":
			return describeQueryMiddlewareStep(catalog, fact, listenerId);
		case "EventPublished":
		case "EventReceived":
		case "SubscribersSelected":
		case "EventBroadcast":
		case "SubscriberDelivered":
		case "PublicationReturned":
		case "PublicationCompleted":
			return describeEventBusStep(catalog, fact, listenerId);
		case "ReadModelChanged":
			return {
				tooltip: (
					<>
						I {fact.change} in the {fact.tableName} table and confirm.
					</>
				),
				context:
					"The read model is an ordinary table. The orders table is not touched.",
				summary: `changed ${fact.tableName}.`,
			};
		case "ReadModelRead":
			return {
				tooltip: (
					<>
						I read the {fact.tableName} table and return: {fact.answer}.
					</>
				),
				context:
					"This read does not use the orders table, so it never competes with a change.",
				summary: `read ${fact.tableName}.`,
			};
		case "ReactionStarted":
			return {
				tooltip: <>I receive the {fact.event.type} event. I need to react.</>,
				context:
					"The event says who to tell, so the subscriber does not load the order.",
				summary: `received ${fact.event.type}.`,
			};
		case "TransactionStarted":
			return {
				tooltip: <>I start a transaction and confirm.</>,
				context:
					"From here, the database can undo every change until the transaction ends.",
				summary: "started a transaction.",
			};
		case "TransactionCommitted":
			return {
				tooltip: <>I commit the transaction and confirm.</>,
				context: "The changes are now permanent.",
				summary: "committed the transaction.",
			};
		case "TransactionRolledBack":
			return {
				tooltip: <>I roll back the transaction and confirm.</>,
				context:
					"Every order is exactly as it was when the transaction started.",
				summary: "rolled back the transaction.",
			};
		case "HandlerSelected":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> only{" "}
						{renderComponentName(catalog, fact.handlerId)} handles{" "}
						{describeMessage(fact).type}, so I choose it.
					</>
				),
				context: `The bus picks the one handler registered for this ${describeMessage(fact).noun}.`,
				summary: `selected ${fact.handlerId}.`,
			};
		case "CommandRouted":
		case "QueryRouted":
			return {
				tooltip: (
					<>
						I send the {describeMessage(fact).name} to{" "}
						{renderComponentName(catalog, listenerId)}.
					</>
				),
				context: `The bus runs no business logic. It only connects a ${describeMessage(fact).noun} to its handler.`,
				summary: `sent ${describeMessage(fact).type} to ${listenerId}.`,
			};
		case "CommandHandled":
		case "QueryAnswered":
			return {
				tooltip: (
					<>
						{describeReturn(fact.result)} to{" "}
						{renderComponentName(catalog, listenerId)}.
					</>
				),
				context: `The handler answers the bus. It does not know which controller sent the ${describeMessage(fact).noun}.`,
				summary: `answered ${listenerId}.`,
			};
		case "CommandConfirmed":
		case "QueryResultReturned":
			return {
				tooltip: (
					<>
						I pass the {fact.result.kind === "rejected" ? "refusal" : "answer"}{" "}
						on to {renderComponentName(catalog, listenerId)}.
					</>
				),
				context: "The answer follows the same path back, unchanged.",
				summary: `answered ${listenerId}.`,
			};
		case "ConfirmationReceived":
		case "QueryResultReceived":
			return {
				tooltip: <>{describeAnswer(fact.result)}.</>,
				context:
					"The controller only has to pass this on. It made no decision about the order.",
				summary: `received: ${describeResult(fact.result)}.`,
			};
		case "CollaboratorAsked":
			return {
				tooltip: (
					<>
						{listenerId === coffeeShopComponentIds.notifier
							? "The order is saved. "
							: null}
						I ask {renderComponentName(catalog, listenerId)} {fact.request}.
					</>
				),
				context: describeCollaboration(listenerId),
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "OrderRead":
			return {
				tooltip: fact.order ? (
					<>
						I find {fact.id} and return it: its status is "{fact.order.status}".
					</>
				) : (
					<>I find no order named {fact.id}.</>
				),
				context:
					"A row is plain data. It does not know which changes are allowed.",
				summary: `looked up ${fact.id}.`,
			};
		case "EventsRead":
			return {
				tooltip:
					fact.events.length > 0 ? (
						<>
							I find the events of {fact.orderId} and return them:{" "}
							{listTypes(fact.events)}.
						</>
					) : (
						<>I find no event for {fact.orderId}.</>
					),
				context:
					"The status is not stored here. The events are the only source of truth.",
				summary: `looked up the events of ${fact.orderId}.`,
			};
		case "EventsAppended":
			return {
				tooltip: <>I add {listTypes(fact.events)} at the end and confirm.</>,
				context:
					"Nothing is updated or deleted, so the table is also a complete audit log.",
				summary: `added ${listTypes(fact.events)}.`,
			};
		case "CustomersFound":
			return {
				tooltip: (
					<>
						I select the customer names of the orders with the status "
						{fact.status}" and return them:{" "}
						{fact.customerNames.join(", ") || "nobody"}.
					</>
				),
				context:
					"The query runs on the same orders table that every change writes to.",
				summary: `found the customers of the ${fact.status} orders.`,
			};
		case "DecisionMade":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> {fact.decision}.
					</>
				),
				context: describeRuleOwnership(speakerId),
				summary: `decided: ${fact.decision}.`,
			};
		case "OrderMapped":
			return {
				tooltip: <>I {fact.mapping}.</>,
				context:
					"Every controller that changes an order repeats this mapping between rows and orders.",
				summary: `chose to ${fact.mapping}.`,
			};
		case "RepositoryCalled":
			return {
				tooltip: <>I receive the request. {fact.need}.</>,
				context:
					"The repository looks like a collection of orders. The controller only knows how to get one and save one.",
				summary: "received the request.",
			};
		case "RowRequested":
			return {
				tooltip: (
					<>
						I ask {renderComponentName(catalog, listenerId)} {fact.request}.
					</>
				),
				context: "To change orders, only the repository talks to the database.",
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "RepositoryAnswered":
			return {
				tooltip: (
					<>
						{fact.answer} to {renderComponentName(catalog, listenerId)}.
					</>
				),
				context:
					"The controller never sees a row. It would not notice a different way of storing orders.",
				summary: `answered ${listenerId}.`,
			};
		case "OrderDecided":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> {fact.decision}. {decisionNote}I answer{" "}
						{renderComponentName(catalog, listenerId)}.
					</>
				),
				context:
					"The aggregate protects its own rules. No controller can skip them.",
				summary: `decided: ${fact.decision}.`,
			};
		case "OrderSaved":
			return {
				tooltip: (
					<>
						I save {fact.order.id} as "{fact.order.status}" and confirm.
					</>
				),
				context:
					"The database stores whatever the script sends. It checks no business rule.",
				summary: `saved ${fact.order.id} as ${fact.order.status}.`,
			};
		case "CustomerNotified":
			return {
				tooltip: (
					<>
						I tell {fact.customerName} that {fact.orderId} is ready, and
						confirm.
					</>
				),
				context: "The controller waits for this before it can answer.",
				summary: `notified ${fact.customerName} about ${fact.orderId}.`,
			};
		case "ResponseReturned":
			return {
				tooltip: (
					<>
						{describeReturn(fact.result)} to{" "}
						{renderComponentName(catalog, listenerId)}.
					</>
				),
				context: "The script ends here. The answer goes back to the client.",
				summary: `answered ${listenerId}.`,
			};
		case "ResponseReceived":
			return {
				tooltip: <>{describeAnswer(fact.result)}.</>,
				context:
					"The client only sees the answer. It knows nothing about the steps behind it.",
				summary: `received: ${describeResult(fact.result)}.`,
			};
	}
}

type MessageFact = { readonly command: Command } | { readonly query: Query };

function describeMessage(fact: MessageFact) {
	const { noun, type } =
		"query" in fact
			? { noun: "query", type: fact.query.type }
			: { noun: "command", type: fact.command.type };
	return { noun, type, name: `${type} ${noun}` };
}

function describeCollaboration(collaboratorId: string): string {
	if (collaboratorId === coffeeShopComponentIds.notifier) {
		return "The notification is hard-wired into this script.";
	}
	if (collaboratorId === coffeeShopComponentIds.order) {
		return "The controller no longer checks the rules. It asks the aggregate to act.";
	}
	if (collaboratorId === coffeeShopComponentIds.repository) {
		return "The controller asks for an order or hands one over. It does not know how orders are stored.";
	}
	return "The script talks to the database itself. Nothing sits between them.";
}

function describeRuleOwnership(controllerId: string): string {
	if (!statusChecks[controllerId]) {
		return "This decision is written inside the script.";
	}
	return "StartPreparingController, MarkReadyController, and PickUpController each carry their own copy of this status check. Nothing keeps the copies consistent.";
}

function describeReturn(result: ScriptResult): string {
	switch (result.kind) {
		case "order":
			return `Everything is done. I return ${[result.order.id, ...listEventTypes(result)].join(" and ")}`;
		case "pickup-screen":
			return "Everything is done. I return the customer names";
		case "order-status":
			return `Everything is done. I return the status of ${result.orderId}`;
		case "rejected":
			return "I stop here. I return the refusal";
	}
}

function describeCarriedEvents(result: ScriptResult): string {
	const eventTypes = result.kind === "order" ? listEventTypes(result) : [];
	return eventTypes.length === 0
		? ""
		: ` The answer carries ${eventTypes.join(" and ")}.`;
}

function listTypes(events: readonly Event[]): string {
	return events.map((event) => event.type).join(", ");
}

function listEventTypes({ events = [] }: OrderResult): readonly string[] {
	return events.map((event) => event.type);
}

function describeAnswer(result: ScriptResult): string {
	switch (result.kind) {
		case "order":
		case "order-status":
			return `I receive the answer: ${describeResult(result)}`;
		case "pickup-screen":
			return `I receive the names to show: ${result.customerNames.join(", ") || "nobody"}`;
		case "rejected":
			return `I receive the refusal: ${result.reason}`;
	}
}
