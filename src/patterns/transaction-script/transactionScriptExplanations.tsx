import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import { itemColorVocabulary } from "../itemColorVocabulary.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";
import {
	type TransactionScriptEvent,
	transactionScriptComponentIds,
} from "./types.ts";

const catalog: ComponentCatalog = {
	[transactionScriptComponentIds.updateClient]: {
		name: "UpdateItemClient",
		className: patternsStyles.transactionClient,
	},
	[transactionScriptComponentIds.readClient]: {
		name: "ReadItemClient",
		className: patternsStyles.transactionClient,
	},
	[transactionScriptComponentIds.updateController]: {
		name: "UpdateItemController",
		className: patternsStyles.controller,
	},
	[transactionScriptComponentIds.readController]: {
		name: "ReadItemController",
		className: patternsStyles.controller,
	},
	[transactionScriptComponentIds.database]: {
		name: "Database",
		className: patternsStyles.database,
	},
};

export const transactionScriptVocabulary = createVocabulary(catalog, {
	...itemColorVocabulary,
	client: patternsStyles.transactionClient,
	controller: patternsStyles.controller,
	script: patternsStyles.controller,
	scripts: patternsStyles.controller,
	"transaction script": patternsStyles.controller,
	database: patternsStyles.database,
	row: patternsStyles.database,
});

export function getTransactionScriptExplanation(
	event: TransactionScriptEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		transactionScriptVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: TransactionScriptEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);
	const listenerName = getComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "UpdateRequested":
			return {
				tooltip: (
					<>
						I ask {listener} to change {fact.id} to {fact.shape} / {fact.color}.
					</>
				),
				context:
					"The client calls the controller directly. One script handles the whole use case, so you can read it in one place.",
				summary: `asked ${listenerName} to update ${fact.id}.`,
			};
		case "UpdateStarted":
			return {
				tooltip: (
					<>I receive the request. I need to check the shape and the color.</>
				),
				context:
					"This is a transaction script: one procedure that runs the use case from start to finish.",
				summary: `started updating ${fact.id}.`,
			};
		case "UpdateValidated":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> {fact.shape} and {fact.color} are
						supported, so I can save them.
					</>
				),
				context:
					"The rule is written inside the script. Another script could need it too, and nothing would force that script to check it.",
				summary: `accepted ${fact.shape} and ${fact.color}.`,
			};
		case "SaveRequested":
			return {
				tooltip: (
					<>
						I ask {listener} to save {fact.id} as {fact.shape} / {fact.color}.
					</>
				),
				context:
					"The script talks to the database itself. Nothing sits between them.",
				summary: `asked ${listenerName} to save ${fact.id}.`,
			};
		case "ItemSaved":
			return {
				tooltip: (
					<>
						I save {fact.item.id} as {fact.item.shape} / {fact.item.color} and
						confirm to {listener}.
					</>
				),
				context:
					"The database stores what the script sends. It checks no business rule.",
				summary: `saved ${fact.item.id}.`,
			};
		case "UpdateReturned":
			return {
				tooltip: <>Everything is done. I confirm to {listener}.</>,
				context: "The script ends here. The answer goes back to the client.",
				summary: `confirmed to ${listenerName}.`,
			};
		case "UpdateCompleted":
			return {
				tooltip: <>I receive the confirmation: {fact.id} is updated.</>,
				context: "The client knows nothing about the steps behind the answer.",
				summary: `received the confirmation for ${fact.id}.`,
			};
		case "ReadRequested":
			return {
				tooltip: (
					<>
						I ask {listener} for {fact.id}.
					</>
				),
				context: "Reading is another use case, so it has its own script.",
				summary: `asked ${listenerName} for ${fact.id}.`,
			};
		case "ReadStarted":
			return {
				tooltip: <>I receive the request. I need to find {fact.id}.</>,
				context:
					"Like the update, this script runs its use case from start to finish.",
				summary: `started reading ${fact.id}.`,
			};
		case "ItemRequested":
			return {
				tooltip: (
					<>
						I ask {listener} for {fact.id}.
					</>
				),
				context:
					"The script talks to the database itself. Nothing sits between them.",
				summary: `asked ${listenerName} for ${fact.id}.`,
			};
		case "ItemRead":
			return {
				tooltip: (
					<>
						{fact.item
							? `I find ${fact.id}, ${fact.item.shape} / ${fact.item.color}, and return it`
							: `I find no ${fact.id} and say so`}{" "}
						to {listener}.
					</>
				),
				context: "The database looks up the row by its identifier.",
				summary: `looked up ${fact.id}.`,
			};
		case "ItemChecked":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong>{" "}
						{fact.found
							? `${fact.id} exists, so I can return it`
							: `${fact.id} does not exist, so I return nothing`}
						.
					</>
				),
				context: "The script decides what to answer.",
				summary: `checked that ${fact.id} exists.`,
			};
		case "ReadReturned":
			return {
				tooltip: (
					<>
						Everything is done. I return{" "}
						{fact.found ? fact.id : "an empty answer"} to {listener}.
					</>
				),
				context: "The script ends here. The answer goes back to the client.",
				summary: `answered ${listenerName}.`,
			};
		case "ReadCompleted":
			return {
				tooltip: (
					<>
						{fact.item
							? `I receive ${fact.id}: ${fact.item.shape} / ${fact.item.color}`
							: `I receive no item for ${fact.id}`}
						.
					</>
				),
				context: "The client knows nothing about the steps behind the answer.",
				summary: `received the answer for ${fact.id}.`,
			};
	}
}
