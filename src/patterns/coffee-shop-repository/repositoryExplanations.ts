import {
	explainCoffeeShopStep,
	type StageContexts,
} from "../coffee-shop-transaction-script/coffeeShopExplanations.tsx";
import type { CoffeeShopEvent } from "../coffee-shop-transaction-script/types.ts";
import type { PatternExplanation } from "../explanationTypes.ts";

const stageContexts: StageContexts = {
	RequestSent:
		"The client calls the controller directly, exactly as in the previous stages.",
	RequestReceived:
		"The controller still runs the use case, but neither the order rules nor the mapping are written here.",
	DecisionMade:
		"The controller only decides what to do next. The order rules belong to the Order aggregate.",
	OrderMapped:
		"This mapping is written once, in the repository. In the previous stage, every controller that changes an order repeated it.",
	OrderSaved:
		"The database stores the row it receives. It checks no business rule.",
	ResponseReturned:
		"The use case ends here. The answer goes back to the client.",
};

export function getRepositoryCoffeeShopExplanation(
	event: CoffeeShopEvent,
): PatternExplanation {
	return explainCoffeeShopStep(event, stageContexts);
}
