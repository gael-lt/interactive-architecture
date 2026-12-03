import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";

const stageContexts: StageContexts = {
	RequestSent:
		"The client calls the controller directly, exactly as in the previous stage.",
	RequestReceived:
		"The controller still runs the use case, but the order rules are no longer written here.",
	DecisionMade:
		"The controller only decides how to answer. The order rules belong to the Order aggregate.",
	ResponseReturned:
		"The use case ends here. The answer goes back to the client.",
};

export function getDomainModelCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(event, stageContexts);
}
