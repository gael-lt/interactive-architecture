import type { ItemId } from "../../domain/shared/ItemId.ts";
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
import { type ProjectionEvent, projectionComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[projectionComponentIds.publisher]: {
		name: projectionComponentIds.publisher,
		className: patternsStyles.client,
	},
	[projectionComponentIds.findClient]: {
		name: projectionComponentIds.findClient,
		className: patternsStyles.client,
	},
	[projectionComponentIds.projection]: {
		name: projectionComponentIds.projection,
		className: patternsStyles.eventHandler,
	},
	[projectionComponentIds.readModel]: {
		name: projectionComponentIds.readModel,
		className: patternsStyles.database,
	},
};

export const projectionVocabulary = createVocabulary(catalog, {
	...itemColorVocabulary,
	client: patternsStyles.client,
	publisher: patternsStyles.client,
	event: patternsStyles.event,
	events: patternsStyles.event,
	ColorHasChanged: patternsStyles.event,
	projection: patternsStyles.eventHandler,
	"read model": patternsStyles.database,
	"read models": patternsStyles.database,
});

export function getProjectionExplanation(
	event: ProjectionEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		projectionVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: ProjectionEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "EventPublished":
			return {
				tooltip: (
					<>
						{fact.event.id} is now {fact.event.color}. I publish the{" "}
						{fact.event.type} event to {listener}.
					</>
				),
				context:
					"The publisher says what happened. It does not know how the information will be read.",
				summary: `published ${fact.event.type} to ${listenerId}.`,
			};
		case "EventReceived":
			return {
				tooltip: (
					<>
						I receive the {fact.event.type} event. I need to update the read
						model.
					</>
				),
				context:
					"The item has already changed, but the read model has not. Until the projection finishes, a read gets the old answer: this is eventual consistency. Updating both in one transaction would avoid it, but each change would take longer.",
				summary: `received ${fact.event.type}.`,
			};
		case "EventTranslated":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> items are grouped by color, so{" "}
						{fact.event.id} must move to the {fact.event.color} group.
					</>
				),
				context:
					"The projection turns an event into the shape the question needs.",
				summary: `decided to move ${fact.event.id}.`,
			};
		case "ChangeRequested":
			return {
				tooltip: (
					<>
						I ask {listener} to move {fact.event.id} to {fact.event.color}.
					</>
				),
				context:
					"The work is done once, when the item changes, and not each time someone reads.",
				summary: `asked ${listenerId} to move ${fact.event.id}.`,
			};
		case "ItemMoved":
			return {
				tooltip: (
					<>
						I move {fact.event.id} to {fact.event.color} and confirm.
					</>
				),
				context:
					"The read model is only a copy. If the events are kept, it can be deleted and built again from them.",
				summary: `moved ${fact.event.id} to ${fact.event.color}.`,
			};
		case "EventProjected":
			return {
				tooltip: <>The read model is up to date. I confirm to {listener}.</>,
				context:
					"One event could feed many projections, each with its own read model.",
				summary: `confirmed to ${listenerId}.`,
			};
		case "PublicationCompleted":
			return {
				tooltip: (
					<>I receive the confirmation: {fact.event.type} is published.</>
				),
				context: "The publisher still does not know that a read model exists.",
				summary: `received the confirmation of ${fact.event.type}.`,
			};
		case "ItemsRequested":
			return {
				tooltip: (
					<>
						I ask {listener} for the {fact.color} items.
					</>
				),
				context: "The client reads the answer directly. No event is involved.",
				summary: `asked ${listenerId} for the ${fact.color} items.`,
			};
		case "ItemsFound":
			return {
				tooltip: (
					<>
						I look at the {fact.color} group and return it:{" "}
						{describeItems(fact.itemIds)}.
					</>
				),
				context:
					"The read uses its own table, so it does not compete with changes to the items.",
				summary: `returned ${describeItems(fact.itemIds)}.`,
			};
		case "ItemsReceived":
			return {
				tooltip: <>I receive the answer: {describeItems(fact.itemIds)}.</>,
				context: "The answer arrives in the shape the client needs.",
				summary: `received ${describeItems(fact.itemIds)}.`,
			};
	}
}

export function describeItems(itemIds: readonly ItemId[]): string {
	return itemIds.join(", ") || "no item";
}
