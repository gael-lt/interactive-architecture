import { selectQueryBusContexts } from "../coffee-shop-query-bus/queryBusExplanations.ts";
import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import {
	type CoffeeShopEvent,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";

const stageContexts: StageContexts = {
	TransactionCommitted:
		"The change is now permanent, but its event is not published yet. If the program stopped right now, nobody would react to it.",
	OrderDecided:
		"The Order only records events. It does not know who will react.",
	CommandHandled:
		"The handler returns the events with its answer. In this shop, a refused command has no events.",
	CustomerNotified:
		"The transaction is already committed, so the customer never hears about a change that is undone.",
};

const speakerContexts: Readonly<Record<string, StageContexts | undefined>> = {
	[coffeeShopComponentIds.markReadyHandler]: {
		RequestReceived:
			"The handler no longer knows the notifier. It saves the order and returns the event.",
	},
	[coffeeShopComponentIds.publishingMiddleware]: {
		RequestReceived:
			"An event says that the system has changed, or that it refused to change. Until the transaction ends, neither is certain.",
		DecisionMade:
			"Events wait for the commit. A refusal could be an event too, but this shop does not publish any.",
	},
	[coffeeShopComponentIds.notifyCustomer]: {
		DecisionMade:
			"This reaction used to be part of MarkReadyHandler. Now it has its own place.",
		CollaboratorAsked:
			"Only this subscriber knows the notifier. A new reaction would be a new subscriber.",
	},
};

export function getEventBusCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	const [speakerId] = event.subjectIds;
	return explainCoffeeShopStep(
		event,
		selectEventBusContexts(speakerId),
		describeRecording(event),
	);
}

export function selectEventBusContexts(speakerId: string): StageContexts {
	return {
		...selectQueryBusContexts(speakerId),
		...stageContexts,
		...speakerContexts[speakerId],
	};
}

export function describeRecording({ payload: fact }: CoffeeShopEvent): string {
	if (fact.kind !== "OrderDecided") {
		return "";
	}
	if (!fact.accepted) {
		return "Nothing changes, so I record no event. ";
	}
	const eventTypes = fact.events?.map((event) => event.type) ?? [];
	return `I record the ${eventTypes.join(" and ")} event. `;
}
