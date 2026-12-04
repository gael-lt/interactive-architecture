import { selectBusMiddlewareContexts } from "../coffee-shop-bus-middleware/busMiddlewareExplanations.ts";
import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import {
	type CoffeeShopEvent,
	coffeeShopComponentIds,
} from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";
import { queryControllerIds, queryHandlerIds } from "./queryBusScenario.ts";

const controllerContexts: StageContexts = {
	RequestReceived:
		"The controller no longer reads the database. It only describes the request as a query.",
};

const busContexts: StageContexts = {
	QueryReceived:
		"Every read now enters through the query bus, just as every change enters through the command bus.",
};

const handlerContexts: StageContexts = {
	RequestReceived:
		"The read moved here from the controller. The handler runs it from start to finish.",
	CollaboratorAsked:
		"The handler reads rows straight from the database. It changes nothing, so it needs no Order aggregate.",
	DecisionMade:
		"The handler only decides what to return. It never changes an order.",
};

export function getQueryBusCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(
		event,
		selectQueryBusContexts(event.subjectIds[0]),
	);
}

export function selectQueryBusContexts(speakerId: string): StageContexts {
	return {
		...selectBusMiddlewareContexts(speakerId),
		...selectSpeakerContexts(speakerId),
	};
}

function selectSpeakerContexts(speakerId: string): StageContexts {
	if (speakerId === coffeeShopComponentIds.queryBus) {
		return busContexts;
	}
	if (queryHandlerIds.includes(speakerId)) {
		return handlerContexts;
	}
	if (queryControllerIds.includes(speakerId)) {
		return controllerContexts;
	}
	return {};
}
