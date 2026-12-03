import type { EventBusFact } from "../../domain/event-bus/types.ts";
import type { RecordingContext } from "../../simulation/types.ts";
import { type EventBusEvent, eventBusComponentIds } from "./types.ts";

export const EVENT_BUS_STEP_DURATION = 500;

export function adaptEventBusFacts(
	facts: readonly EventBusFact[],
	context: RecordingContext,
): readonly EventBusEvent[] {
	let previousEventId: string | undefined;

	return facts.map((fact, index) => {
		const sequence = context.firstSequence + index;
		const id = `${context.actionId}.${sequence}.${fact.kind}`;
		const event: EventBusEvent = {
			id,
			sequence,
			time: context.startTime + index * EVENT_BUS_STEP_DURATION,
			duration: EVENT_BUS_STEP_DURATION,
			kind: fact.kind,
			subjectIds: getSubjectIds(fact),
			payload: fact,
			causedBy: previousEventId,
			explanationId: `event-bus.${fact.kind}`,
		};
		previousEventId = id;
		return event;
	});
}

function getSubjectIds(fact: EventBusFact): readonly string[] {
	switch (fact.kind) {
		case "EventPublished":
			return [eventBusComponentIds.client, eventBusComponentIds.bus];
		case "EventReceived":
		case "SubscribersSelected":
			return [eventBusComponentIds.bus];
		case "EventBroadcast":
			return [eventBusComponentIds.bus, ...fact.subscriberIds];
		case "SubscriberDelivered":
			return [fact.subscriberId, eventBusComponentIds.bus];
		case "PublicationReturned":
			return [eventBusComponentIds.bus, eventBusComponentIds.client];
		case "PublicationCompleted":
			return [eventBusComponentIds.client];
	}
}
