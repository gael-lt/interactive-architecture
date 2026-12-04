import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
} from "../stepExplanation.tsx";
import { describeEventBusStep } from "./describeEventBusStep.tsx";
import { type EventBusEvent, eventBusComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[eventBusComponentIds.client]: {
		name: "EventBusClient",
		className: patternsStyles.client,
	},
	[eventBusComponentIds.bus]: {
		name: "EventBus",
		className: patternsStyles.eventBus,
	},
	[eventBusComponentIds.shapeSubscriber]: {
		name: "WhenShapeHasChangedDoSomething",
		className: patternsStyles.eventHandler,
	},
	[eventBusComponentIds.secondShapeSubscriber]: {
		name: "WhenShapeHasChangedDoSomethingElse",
		className: patternsStyles.eventHandler,
	},
	[eventBusComponentIds.colorSubscriber]: {
		name: "WhenColorHasChangedDoSomething",
		className: patternsStyles.eventHandler,
	},
};

export const eventBusVocabulary = createVocabulary(catalog, {
	publisher: patternsStyles.client,
	publishers: patternsStyles.client,
	producers: patternsStyles.client,
	event: patternsStyles.event,
	events: patternsStyles.event,
	"event bus": patternsStyles.eventBus,
	bus: patternsStyles.eventBus,
	subscriber: patternsStyles.eventHandler,
	subscribers: patternsStyles.eventHandler,
	consumers: patternsStyles.eventHandler,
});

export function getEventBusExplanation(
	event: EventBusEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		eventBusVocabulary,
		speakerId,
		describeEventBusStep(catalog, event.payload, listenerId),
	);
}
