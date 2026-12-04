import type { QueryMiddlewareFact } from "../../domain/query-bus/types.ts";
import {
	type ComponentCatalog,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";

export function describeQueryMiddlewareStep(
	catalog: ComponentCatalog,
	fact: QueryMiddlewareFact,
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);
	const listenerName = getComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "QueryPipelineStarted":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> every query goes through my middleware
						first, so I start with{" "}
						{renderComponentName(catalog, fact.firstMiddlewareId)}.
					</>
				),
				context:
					"The query bus has its own middleware. It needs no transaction, because a query changes nothing.",
				summary: `started with ${getComponentName(catalog, fact.firstMiddlewareId)}.`,
			};
		case "QueryMiddlewareCalled":
			return {
				tooltip: (
					<>
						I send the {fact.query.type} query to {listener}.
					</>
				),
				context:
					"A query middleware receives the query before its handler does.",
				summary: `sent ${fact.query.type} to ${listenerName}.`,
			};
		case "QueryMiddlewareContinued":
			return {
				tooltip: (
					<>
						{fact.work}. I tell {listener} to continue.
					</>
				),
				context:
					"This middleware only knows queries. Commands have their own, on the other bus.",
				summary: `told ${listenerName} to continue.`,
			};
		case "QueryMiddlewareResumed":
			return {
				tooltip: <>I pass the answer back to {listener}.</>,
				context:
					"The middleware told the bus to continue, so it receives the answer first.",
				summary: `passed the answer back to ${listenerName}.`,
			};
		case "QueryMiddlewareReturned":
			return {
				tooltip: (
					<>
						{fact.work}. I return the answer to {listener}.
					</>
				),
				context:
					"The answer comes back through the middleware, which passes it on unchanged.",
				summary: `returned the answer to ${listenerName}.`,
			};
	}
}
