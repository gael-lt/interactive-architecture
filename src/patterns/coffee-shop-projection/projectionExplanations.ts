import {
	describeRecording,
	selectEventBusContexts,
} from "../coffee-shop-event-bus/eventBusExplanations.ts";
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
		"The orders table is up to date, but the read models are not yet. A query sent right now would get the old answer.",
	ReadModelChanged:
		"Here, the read model is a table in the same database. It could also be in another database, so that reads and writes run on different servers.",
};

const projectionContexts: StageContexts = {
	ReactionStarted:
		"Here, the projection runs in the same process as the command. A separate process could do this work, or the database itself, with a trigger or a materialized view.",
	DecisionMade:
		"The orders table has already changed, but this read model has not. They will agree soon, not instantly: this is eventual consistency.",
	CollaboratorAsked:
		"The work is done once, when the order changes, and not each time someone reads.",
	SubscriberDelivered:
		"This read model agrees with the orders table again. A new screen would only need a new projection.",
};

const queryHandlerContexts: StageContexts = {
	RequestReceived:
		"The query is the same as before. Only the table behind it has changed, and the controller cannot tell.",
	CollaboratorAsked:
		"Queries only use read models. They could be indexed, copied, or moved without touching a command.",
	DecisionMade:
		"If the projection had not run yet, this answer would be slightly old. A screen can accept that. Commands cannot, so they check their rules on the orders table.",
};

const speakerContexts: Readonly<Record<string, StageContexts | undefined>> = {
	[coffeeShopComponentIds.pickupScreenProjection]: projectionContexts,
	[coffeeShopComponentIds.orderStatusProjection]: projectionContexts,
	[coffeeShopComponentIds.getOrderHandler]: queryHandlerContexts,
	[coffeeShopComponentIds.getPickupScreenHandler]: queryHandlerContexts,
};

export function getProjectionCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	const [speakerId] = event.subjectIds;
	return explainCoffeeShopStep(
		event,
		selectProjectionContexts(speakerId),
		describeRecording(event),
	);
}

export function selectProjectionContexts(speakerId: string): StageContexts {
	return {
		...selectEventBusContexts(speakerId),
		...stageContexts,
		...speakerContexts[speakerId],
	};
}
