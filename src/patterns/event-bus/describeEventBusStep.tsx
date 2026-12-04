import type { EventBusFact } from "../../domain/event-bus/types.ts";
import patternsStyles from "../Explanation.module.css";
import {
	type ComponentCatalog,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";

export function describeEventBusStep(
	catalog: ComponentCatalog,
	fact: EventBusFact,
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
						I publish the {event} event to {listener}.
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
						{describeSelection(fact.subscriberIds.length)}.
					</>
				),
				context:
					"Unlike a command, an event can have any number of subscribers, including none.",
				summary: `selected ${countSubscribers(fact.subscriberIds.length)}.`,
			};
		case "EventBroadcast":
			return {
				tooltip: (
					<>
						I send the {event} event to every matching subscriber, in
						registration order.
					</>
				),
				context:
					"New subscribers can be added without changing the publisher. The price is that the publisher's code does not show what happens next.",
				summary: `broadcast ${fact.event.type}.`,
			};
		case "SubscriberDelivered":
			return {
				tooltip: (
					<>
						My reaction to {event} is done. I confirm to {listener}.
					</>
				),
				context:
					"Each subscriber reacts on its own, without knowing about the others.",
				summary: `reacted to ${fact.event.type}.`,
			};
		case "PublicationReturned":
			return {
				tooltip: <>Nobody is left to notify. I confirm to {listener}.</>,
				context:
					"The bus waits for each subscriber in turn before it answers, so a slow subscriber delays the publisher.",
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

function countSubscribers(subscriberCount: number): string {
	return subscriberCount === 1
		? "1 subscriber"
		: `${subscriberCount} subscribers`;
}

function describeSelection(subscriberCount: number): string {
	if (subscriberCount === 0) {
		return "nobody subscribed to this event, so I notify nobody";
	}
	if (subscriberCount === 1) {
		return "one subscriber matches this event, so I notify it";
	}
	return `${subscriberCount} subscribers match this event, so I notify all of them`;
}
