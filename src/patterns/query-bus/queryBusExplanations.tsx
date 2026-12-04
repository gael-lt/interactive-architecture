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
import { type QueryBusEvent, queryBusComponentIds } from "./types.ts";

const catalog: ComponentCatalog = {
	[queryBusComponentIds.client]: {
		name: "QueryBusClient",
		className: patternsStyles.client,
	},
	[queryBusComponentIds.bus]: {
		name: "QueryBus",
		className: patternsStyles.queryBus,
	},
	[queryBusComponentIds.colorHandler]: {
		name: "GetItemColorHandler",
		className: patternsStyles.queryHandler,
	},
	[queryBusComponentIds.shapeHandler]: {
		name: "GetItemShapeHandler",
		className: patternsStyles.queryHandler,
	},
};

export const queryBusVocabulary = createVocabulary(catalog, {
	client: patternsStyles.client,
	producers: patternsStyles.client,
	query: patternsStyles.query,
	queries: patternsStyles.query,
	"query bus": patternsStyles.queryBus,
	bus: patternsStyles.queryBus,
	handler: patternsStyles.queryHandler,
	handlers: patternsStyles.queryHandler,
	consumers: patternsStyles.queryHandler,
});

export function getQueryBusExplanation(
	event: QueryBusEvent,
): PatternExplanation {
	const [speakerId, listenerId = speakerId] = event.subjectIds;
	return explainStep(
		catalog,
		queryBusVocabulary,
		speakerId,
		describeStep(event.payload, listenerId),
	);
}

function describeStep(
	fact: QueryBusEvent["payload"],
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);
	const listenerName = getComponentName(catalog, listenerId);
	const query = <span className={patternsStyles.query}>{fact.query.type}</span>;

	switch (fact.kind) {
		case "QueryDispatched":
			return {
				tooltip: (
					<>
						I send a {query} to {listener}.
					</>
				),
				context:
					"The client describes what it wants to read as a query object. It never knows which handler will answer.",
				summary: `sent ${fact.query.type} to ${listenerName}.`,
			};
		case "QueryReceived":
			return {
				tooltip: <>I receive the {query}. I need to find its handler.</>,
				context:
					"The bus is the single entry point for queries, so logging or caching could be added here once. It does not read any data itself.",
				summary: `received ${fact.query.type}.`,
			};
		case "HandlerSelected":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> only{" "}
						{renderComponentName(catalog, fact.handlerId)} answers {query}, so I
						choose it.
					</>
				),
				context:
					"A query must match exactly one handler. With none or several, the bus refuses the query.",
				summary: `selected ${getComponentName(catalog, fact.handlerId)}.`,
			};
		case "QueryRouted":
			return {
				tooltip: (
					<>
						I send the {query} to {listener}.
					</>
				),
				context:
					"This indirection keeps the client and the handler independent. For a read this simple, a direct call would be shorter.",
				summary: `sent ${fact.query.type} to ${listenerName}.`,
			};
		case "QueryAnswered":
			return {
				tooltip: (
					<>
						I find the answer, "{String(fact.result)}", and return it to{" "}
						{listener}.
					</>
				),
				context:
					"The handler is where the read actually happens. A query returns data and changes nothing.",
				summary: `answered ${String(fact.result)}.`,
			};
		case "QueryResultReturned":
			return {
				tooltip: <>I receive the answer. I return it to {listener}.</>,
				context: "The bus carries the answer back without changing it.",
				summary: `returned the answer to ${listenerName}.`,
			};
		case "QueryResultReceived":
			return {
				tooltip: <>I receive the answer: "{String(fact.result)}".</>,
				context:
					"The client has its data without knowing which handler produced it.",
				summary: `received ${String(fact.result)}.`,
			};
	}
}
