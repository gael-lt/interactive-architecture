import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";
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
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: EventBusEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);
	const listenerName = getComponentName(catalog, listenerId);
	const event = <span className={patternsStyles.event}>{fact.event.type}</span>;

	switch (fact.kind) {
		case "EventPublished":
			return {
				tooltip: (
					<>
						I publish a {event} event to {listener}.
					</>
				),
				context:
					"The publisher describes what happened. It never knows who will react, or whether anyone will.",
				summary: `published ${fact.event.type} to ${listenerName}.`,
			};
		case "EventReceived":
			return {
				tooltip: (
					<>I receive the {event} event. I need to find who subscribed to it.</>
				),
				context:
					"The bus knows the subscribers, so the publisher does not have to.",
				summary: `received ${fact.event.type}.`,
			};
		case "SubscribersSelected":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong>{" "}
						{fact.subscriberIds.length === 1
							? "one subscriber matches"
							: `${fact.subscriberIds.length} subscribers match`}{" "}
						{event}, so I notify{" "}
						{fact.subscriberIds.length === 1 ? "it" : "all of them"}.
					</>
				),
				context:
					"Unlike a command, an event can have any number of subscribers, including none.",
				summary: `selected ${fact.subscriberIds.length} subscribers.`,
			};
		case "EventBroadcast":
			return {
				tooltip: (
					<>
						I send the {event} event to every matching subscriber, in
						registration order.
					</>
				),
				context: "New subscribers can be added without changing the publisher.",
				summary: `broadcast ${fact.event.type}.`,
			};
		case "SubscriberDelivered":
			return {
				tooltip: (
					<>
						I react to the {event} event and confirm to {listener}.
					</>
				),
				context:
					"Each subscriber reacts on its own, without knowing about the others.",
				summary: `reacted to ${fact.event.type}.`,
			};
		case "PublicationReturned":
			return {
				tooltip: <>Every subscriber is done. I confirm to {listener}.</>,
				context: "The bus waits for each subscriber in turn before it answers.",
				summary: `confirmed to ${listenerName}.`,
			};
		case "PublicationCompleted":
			return {
				tooltip: <>I receive the confirmation: {event} is published.</>,
				context: "The publisher still does not know who reacted.",
				summary: `received the confirmation of ${fact.event.type}.`,
			};
	}
}
