import { coffeeShopQueryBusConfig } from "../coffee-shop-query-bus/coffeeShopQueryBusConfig.ts";
import { EventBusNode } from "../event-bus/EventBusNode.tsx";
import { SubscriberNode } from "../event-bus/SubscriberNode.tsx";
import { coffeeShopEventBusIntro } from "./CoffeeShopEventBusIntro.tsx";
import { getEventBusCoffeeShopExplanation } from "./eventBusExplanations.ts";
import { coffeeShopEventBusDefinition } from "./index.ts";

export const coffeeShopEventBusConfig: typeof coffeeShopQueryBusConfig = {
	...coffeeShopQueryBusConfig,
	definition: coffeeShopEventBusDefinition,
	nodeTypes: {
		...coffeeShopQueryBusConfig.nodeTypes,
		EventBus: EventBusNode,
		Subscriber: SubscriberNode,
	},
	intro: coffeeShopEventBusIntro,
	getExplanation: getEventBusCoffeeShopExplanation,
};
