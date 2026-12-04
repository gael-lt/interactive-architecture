import type { Item } from "../../domain/repository/types.ts";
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
import { type RepositoryEvent, repositoryComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[repositoryComponentIds.updateClient]: {
		name: repositoryComponentIds.updateClient,
		className: patternsStyles.client,
	},
	[repositoryComponentIds.readClient]: {
		name: repositoryComponentIds.readClient,
		className: patternsStyles.client,
	},
	[repositoryComponentIds.repository]: {
		name: repositoryComponentIds.repository,
		className: patternsStyles.repository,
	},
	[repositoryComponentIds.database]: {
		name: repositoryComponentIds.database,
		className: patternsStyles.database,
	},
};

export const repositoryVocabulary = createVocabulary(catalog, {
	...itemColorVocabulary,
	client: patternsStyles.client,
	clients: patternsStyles.client,
	repository: patternsStyles.repository,
	database: patternsStyles.database,
	row: patternsStyles.database,
	rows: patternsStyles.database,
});

export function getRepositoryExplanation(
	event: RepositoryEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		repositoryVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: RepositoryEvent["payload"],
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
					"The client uses the repository like a collection: it gets an item or saves one.",
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "RequestReceived":
			return {
				tooltip: <>I receive the request. {fact.need}.</>,
				context: "Only the repository knows that items are stored as rows.",
				summary: "received the request.",
			};
		case "RowRequested":
			return {
				tooltip: (
					<>
						I ask {listener} {fact.request}.
					</>
				),
				context:
					"The repository is the only component that uses the database. A test could replace it with one that keeps items in memory.",
				summary: `asked ${listenerId} ${fact.request}.`,
			};
		case "RowRead":
			return {
				tooltip: fact.row ? (
					<>
						I find the row of {fact.id} and return it: its look is "
						{fact.row.look}".
					</>
				) : (
					<>I find no row for {fact.id}.</>
				),
				context:
					"The row keeps the color and the shape in one text. That suits storage, not the client.",
				summary: `looked up ${fact.id}.`,
			};
		case "RowSaved":
			return {
				tooltip: (
					<>
						I save the row of {fact.row.id} as "{fact.row.look}" and confirm.
					</>
				),
				context: "The database stores rows. It has never heard of items.",
				summary: `saved ${fact.row.id} as ${fact.row.look}.`,
			};
		case "ItemMapped":
			return {
				tooltip: <>I {fact.mapping}.</>,
				context:
					"This mapping is written once. Changing how items are stored only changes the repository. The price is this extra step, even when rows and items look alike.",
				summary: `chose to ${fact.mapping}.`,
			};
		case "ResponseReturned":
			return {
				tooltip: (
					<>
						{fact.answer} to {listener}.
					</>
				),
				context: "No row leaves the repository.",
				summary: `answered ${listenerId}.`,
			};
		case "ItemReceived":
			return {
				tooltip: <>I receive the answer: {describeItem(fact.item)}.</>,
				context: "The client gets an item it can use right away.",
				summary: `received: ${describeItem(fact.item)}.`,
			};
		case "SaveConfirmed":
			return {
				tooltip: <>I receive the confirmation: {fact.id} is saved.</>,
				context: "The client does not know where or how the item was stored.",
				summary: `received the confirmation for ${fact.id}.`,
			};
	}
}

function describeItem(item: Item | undefined): string {
	return item ? `${item.id} is a ${item.color} ${item.shape}` : "no item";
}
