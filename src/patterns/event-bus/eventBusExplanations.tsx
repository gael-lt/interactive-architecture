import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import { type EventBusEvent, eventBusComponentIds } from "./types.ts";

const subscriberNames: Readonly<Record<string, string>> = {
	[eventBusComponentIds.shapeSubscriber]: "WhenShapeHasChangedDoSomething",
	[eventBusComponentIds.secondShapeSubscriber]:
		"WhenShapeHasChangedDoSomethingElse",
	[eventBusComponentIds.colorSubscriber]: "WhenColorHasChangedDoSomething",
};

function getSubscriberName(subscriberId: string): string {
	return subscriberNames[subscriberId] ?? subscriberId;
}

export function getEventBusExplanation(
	event: EventBusEvent,
): PatternExplanation {
	const fact = event.payload;

	switch (fact.kind) {
		case "EventPublished":
			return {
				anchorId: eventBusComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.client}>publisher</span> emits a{" "}
						<span className={patternsStyles.event}>{fact.event.type}</span>{" "}
						event.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.client}>publisher</span> emits
							a <span className={patternsStyles.event}>{fact.event.type}</span>{" "}
							event carrying the item id and the change that occurred, then
							hands it to the{" "}
							<span className={patternsStyles.eventBus}>Event Bus</span>.
						</p>
						<p>
							The <span className={patternsStyles.client}>publisher</span> never
							knows which{" "}
							<span className={patternsStyles.eventHandler}>subscribers</span>{" "}
							will react, or even whether any will. It only knows how to
							describe what happened as an{" "}
							<span className={patternsStyles.event}>event</span> object.
						</p>
					</>
				),
				summary: `Publisher emitted ${fact.event.type}.`,
			};
		case "EventBroadcast": {
			const subscriberCount = fact.subscriberIds.length;
			return {
				anchorId: eventBusComponentIds.bus,
				tooltip: (
					<>
						The <span className={patternsStyles.eventBus}>Event Bus</span>{" "}
						broadcasts the{" "}
						<span className={patternsStyles.event}>{fact.event.type}</span>{" "}
						event to every matching{" "}
						<span className={patternsStyles.eventHandler}>subscriber</span>.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.eventBus}>bus</span>{" "}
							broadcasts the{" "}
							<span className={patternsStyles.event}>{fact.event.type}</span>{" "}
							event to every{" "}
							<span className={patternsStyles.eventHandler}>subscriber</span>{" "}
							whose subscription matches. This publication matches{" "}
							<strong>{subscriberCount}</strong>{" "}
							{subscriberCount === 1 ? "subscriber" : "subscribers"}.
						</p>
						<p>
							This broadcast is the whole point of the pattern: publishers and
							consumers remain fully decoupled, so new{" "}
							<span className={patternsStyles.eventHandler}>subscribers</span>{" "}
							can be added without the{" "}
							<span className={patternsStyles.client}>publisher</span> ever
							knowing.
						</p>
					</>
				),
				summary: `Event Bus broadcast ${fact.event.type} to ${subscriberCount} ${subscriberCount === 1 ? "subscriber" : "subscribers"}.`,
			};
		}
		case "SubscriberDelivered": {
			const subscriberName = getSubscriberName(fact.subscriberId);
			return {
				anchorId: fact.subscriberId,
				tooltip: (
					<>
						The <span className={patternsStyles.eventHandler}>subscriber</span>{" "}
						reacts to the{" "}
						<span className={patternsStyles.event}>{fact.event.type}</span>{" "}
						event.
					</>
				),
				detailed: (
					<>
						<p>
							<span className={patternsStyles.eventHandler}>
								{subscriberName}
							</span>{" "}
							receives the{" "}
							<span className={patternsStyles.event}>{fact.event.type}</span>{" "}
							event and reacts to it — the place where the side effect actually
							happens.
						</p>
						<p>
							Because the <span className={patternsStyles.event}>event</span> is
							broadcast, matching{" "}
							<span className={patternsStyles.eventHandler}>subscribers</span>{" "}
							react independently in registration order. Each one may update a
							read model, trigger another process, or send a notification
							without knowing about the others.
						</p>
					</>
				),
				summary: `${subscriberName} received ${fact.event.type}.`,
			};
		}
	}
}
