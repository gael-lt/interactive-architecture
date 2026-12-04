import { selectCommandBusContexts } from "../coffee-shop-command-bus/commandBusExplanations.ts";
import {
	commandControllerIds,
	commandHandlerIds,
} from "../coffee-shop-command-bus/commandBusScenario.ts";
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
	RepositoryCalled:
		"The repository did not change. It does not know that a transaction is open.",
	CustomerNotified:
		"The transaction is still open. If it rolled back now, the customer would already have been told.",
};

const controllerContexts: StageContexts = {
	RequestReceived:
		"The controller did not change. It does not know that the bus has middleware.",
};

const handlerContexts: StageContexts = {
	RequestReceived:
		"The handler did not change. It contains no logging or transaction code, so reading it no longer tells the whole story.",
};

const transactionContexts: StageContexts = {
	RequestReceived:
		"A command may save several things. A transaction keeps all of them or none.",
	CollaboratorAsked:
		"Only this middleware starts and ends transactions. No handler has to remember to do it.",
	DecisionMade:
		"The middleware only looks at whether the command succeeded. It knows nothing about orders.",
};

export function getBusMiddlewareCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(
		event,
		selectBusMiddlewareContexts(event.subjectIds[0]),
	);
}

export function selectBusMiddlewareContexts(speakerId: string): StageContexts {
	return {
		...selectCommandBusContexts(speakerId),
		...stageContexts,
		...selectSpeakerContexts(speakerId),
	};
}

function selectSpeakerContexts(speakerId: string): StageContexts {
	if (speakerId === coffeeShopComponentIds.transactionMiddleware) {
		return transactionContexts;
	}
	if (commandHandlerIds.includes(speakerId)) {
		return handlerContexts;
	}
	if (commandControllerIds.includes(speakerId)) {
		return controllerContexts;
	}
	return {};
}
