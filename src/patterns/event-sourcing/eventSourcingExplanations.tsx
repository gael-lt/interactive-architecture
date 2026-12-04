import type { ItemEvent } from "../../domain/event-sourcing/types.ts";
import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import { itemColorVocabulary } from "../itemColorVocabulary.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";
import { describeItem } from "./describeItem.ts";
import { type EventSourcingEvent, eventSourcingComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[eventSourcingComponentIds.changeClient]: {
		name: eventSourcingComponentIds.changeClient,
		className: patternsStyles.transactionClient,
	},
	[eventSourcingComponentIds.readClient]: {
		name: eventSourcingComponentIds.readClient,
		className: patternsStyles.transactionClient,
	},
	[eventSourcingComponentIds.repository]: {
		name: eventSourcingComponentIds.repository,
		className: patternsStyles.repository,
	},
	[eventSourcingComponentIds.store]: {
		name: eventSourcingComponentIds.store,
		className: patternsStyles.database,
	},
};

export const eventSourcingVocabulary = createVocabulary(catalog, {
	...itemColorVocabulary,
	client: patternsStyles.transactionClient,
	event: patternsStyles.event,
	events: patternsStyles.event,
	ItemCreated: patternsStyles.event,
	ColorHasChanged: patternsStyles.event,
	repository: patternsStyles.repository,
	"event store": patternsStyles.database,
});

export function getEventSourcingExplanation(
	event: EventSourcingEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		eventSourcingVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: EventSourcingEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "RequestSent":
			return {
				tooltip: (
					<>
						I ask {listener} {fact.request}.
					</>
				),
				context:
					"The client does not know that the item is stored as a list of events.",
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "RequestReceived":
			return {
				tooltip: <>I receive the request. {fact.need}.</>,
				context: "No current state is stored. Everything goes through events.",
				summary: "received the request.",
			};
		case "ChangeDescribed":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> a change is stored as an event, so I keep{" "}
						{fact.event.type} and do not replace anything.
					</>
				),
				context:
					"The event says what happened. Replacing the old color would lose it.",
				summary: `decided to keep ${fact.event.type}.`,
			};
		case "StoreAsked":
			return {
				tooltip: (
					<>
						I ask {listener} {fact.request}.
					</>
				),
				context: "The event store only adds and reads events.",
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "EventAppended":
			return {
				tooltip: <>I add {fact.event.type} at the end and confirm.</>,
				context:
					"Nothing is updated or deleted, so the list is also a complete audit log. The price is that the code must still understand this event years from now.",
				summary: `added ${fact.event.type}.`,
			};
		case "EventsRead":
			return {
				tooltip: (
					<>
						I find the events of {fact.id} and return them:{" "}
						{listTypes(fact.events)}.
					</>
				),
				context: "The events come back in the order in which they happened.",
				summary: `returned the events of ${fact.id}.`,
			};
		case "EventsReplayed":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong>{" "}
						{fact.item
							? `I replay ${listTypes(fact.events)}, so the item is ${describeItem(fact.item)}`
							: "there is no event to replay, so the item does not exist at this point"}
						.
					</>
				),
				context:
					"Replaying fewer events gives the item as it was at that moment. Replaying is fast for a short history and slower for a very long one.",
				summary: `replayed ${listTypes(fact.events)}.`,
			};
		case "ResponseReturned":
			return {
				tooltip: (
					<>
						{fact.answer} to {listener}.
					</>
				),
				context: "The client gets an ordinary answer, without any event.",
				summary: `answered ${listenerId}.`,
			};
		case "ChangeConfirmed":
			return {
				tooltip: <>I receive the confirmation: {fact.id} has changed.</>,
				context: "The old color is still known. It can be read at any time.",
				summary: `received the confirmation for ${fact.id}.`,
			};
		case "ItemReceived":
			return {
				tooltip: <>I receive the answer: {describeItem(fact.item)}.</>,
				context:
					"A table that only keeps the latest state could not answer questions about the past.",
				summary: `received: ${describeItem(fact.item)}.`,
			};
	}
}

function listTypes(events: readonly ItemEvent[]): string {
	return events.map((event) => event.type).join(", ") || "nothing";
}
