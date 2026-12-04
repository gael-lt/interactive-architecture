import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	commandControllerIds,
	commandHandlerIds,
} from "./commandBusScenario.ts";

const stageContexts: StageContexts = {
	RequestSent:
		"The client calls the controller directly, exactly as in the previous stages.",
	CommandReceived: "Every change to an order now enters through the bus.",
	RepositoryCalled:
		"The repository did not change. Handlers now call it instead of controllers.",
	RepositoryAnswered:
		"The handler never sees a row. It would not notice a different way of storing orders.",
	OrderMapped: "This mapping is still written once, in the repository.",
	OrderDecided:
		"The aggregate protects its own rules. No handler can skip them.",
	OrderSaved:
		"The database stores the row it receives. It checks no business rule.",
	CustomerNotified:
		"MarkReadyHandler waits for this before it can answer. The notification is still hard-wired, now into the handler.",
	ResponseReturned:
		"The use case ends here. The answer goes back to the client.",
};

const controllerContexts: StageContexts = {
	...stageContexts,
	RequestReceived:
		"The controller no longer runs the use case. It only describes the request as a command, so its code no longer shows what happens next.",
};

const handlerContexts: StageContexts = {
	...stageContexts,
	RequestReceived:
		"The use case moved here from the controller. The handler runs it from start to finish.",
	CollaboratorAsked:
		"The handler knows the collaborators, so the controller does not have to.",
	DecisionMade:
		"The handler only decides what to do next. The order rules belong to the Order aggregate.",
};

export function getCommandBusCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(
		event,
		selectCommandBusContexts(event.subjectIds[0]),
	);
}

export function selectCommandBusContexts(speakerId: string): StageContexts {
	if (commandHandlerIds.includes(speakerId)) {
		return handlerContexts;
	}
	if (commandControllerIds.includes(speakerId)) {
		return controllerContexts;
	}
	return stageContexts;
}
