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
import { describeAnswer, describeItem } from "./itemAnswer.ts";
import { type DomainModelEvent, domainModelComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[domainModelComponentIds.shapeClient]: {
		name: domainModelComponentIds.shapeClient,
		className: patternsStyles.client,
	},
	[domainModelComponentIds.colorClient]: {
		name: domainModelComponentIds.colorClient,
		className: patternsStyles.client,
	},
	[domainModelComponentIds.item]: {
		name: domainModelComponentIds.item,
		className: patternsStyles.aggregate,
	},
};

export const domainModelVocabulary = createVocabulary(catalog, {
	...itemColorVocabulary,
	client: patternsStyles.client,
	clients: patternsStyles.client,
	aggregate: patternsStyles.aggregate,
	"domain model": patternsStyles.aggregate,
	item: patternsStyles.aggregate,
	rule: patternsStyles.rule,
	rules: patternsStyles.rule,
});

export function getDomainModelExplanation(
	event: DomainModelEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		domainModelVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: DomainModelEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "ChangeRequested":
			return {
				tooltip: (
					<>
						I ask {listener} to {fact.change}.
					</>
				),
				context:
					"The client cannot edit the item's data. It can only ask the item to change.",
				summary: `asked ${listenerId} to ${fact.change}.`,
			};
		case "ChangeReceived":
			return {
				tooltip: (
					<>
						I receive the request. I need to check {describeItem(fact.item)}{" "}
						against my rule.
					</>
				),
				context:
					"The rule involves both the shape and the color, so the item checks them together.",
				summary: "received the request.",
			};
		case "RuleChecked":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> {fact.decision}.
					</>
				),
				context:
					"The rule is written once, next to the data it protects, so no client can forget it. This works because the item has all the data it needs. A rule about other items would be harder to place here.",
				summary: `decided: ${fact.decision}.`,
			};
		case "ItemChanged":
			return {
				tooltip: <>I become {describeItem(fact.item)}.</>,
				context: "The item changes its own state, and only after the check.",
				summary: `became ${describeItem(fact.item)}.`,
			};
		case "ChangeAnswered":
			return {
				tooltip: (
					<>
						{fact.answer.accepted
							? "The change is done. I confirm"
							: "I stay as I am. I return the refusal"}{" "}
						to {listener}.
					</>
				),
				context: "The item is valid before and after every request.",
				summary: `answered ${listenerId}.`,
			};
		case "AnswerReceived":
			return {
				tooltip: <>I receive the answer. {describeAnswer(fact.answer)}.</>,
				context: "The client knows the answer, not the rule behind it.",
				summary: `received: ${describeAnswer(fact.answer)}.`,
			};
	}
}
