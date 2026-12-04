import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import {
	commandBusCatalog,
	commandBusVocabulary,
	describeCommandBusStep,
} from "../command-bus/commandBusExplanations.tsx";
import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import {
	type ComponentCatalog,
	createVocabulary,
	explainStep,
	type StepText,
} from "../stepExplanation.tsx";
import { describeMiddlewareStep } from "./describeMiddlewareStep.tsx";
import { type BusMiddlewareEvent, busMiddlewareComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	...commandBusCatalog,
	[busMiddlewareComponentIds.logging]: {
		name: "LoggingMiddleware",
		className: patternsStyles.middleware,
	},
};

export const busMiddlewareVocabulary = createVocabulary(catalog, {
	...commandBusVocabulary,
	middleware: patternsStyles.middleware,
});

export function getBusMiddlewareExplanation(
	event: BusMiddlewareEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		busMiddlewareVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(fact: BusMiddlewareFact, listenerId: string): StepText {
	switch (fact.kind) {
		case "PipelineStarted":
		case "MiddlewareCalled":
		case "MiddlewareContinued":
		case "MiddlewareResumed":
		case "MiddlewareReturned":
			return describeMiddlewareStep(catalog, fact, listenerId);
		default:
			return describeCommandBusStep(fact, listenerId);
	}
}
