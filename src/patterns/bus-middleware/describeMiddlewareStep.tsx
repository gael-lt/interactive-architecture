import type { MiddlewareFact } from "../../domain/bus-middleware/types.ts";
import {
	type ComponentCatalog,
	getComponentName,
	renderComponentName,
	type StepText,
} from "../stepExplanation.tsx";

export function describeMiddlewareStep(
	catalog: ComponentCatalog,
	fact: MiddlewareFact,
	listenerId: string,
): StepText {
	const listener = renderComponentName(catalog, listenerId);
	const listenerName = getComponentName(catalog, listenerId);

	switch (fact.kind) {
		case "PipelineStarted":
			return {
				tooltip: (
					<>
						<strong>Decision:</strong> every command goes through my middleware
						first, so I start with{" "}
						{renderComponentName(catalog, fact.firstMiddlewareId)}.
					</>
				),
				context:
					"The order is fixed when the bus is created. It matters, because each middleware works around the ones that come after it.",
				summary: `started with ${getComponentName(catalog, fact.firstMiddlewareId)}.`,
			};
		case "MiddlewareCalled":
			return {
				tooltip: (
					<>
						I send the {fact.command.type} command to {listener}.
					</>
				),
				context: "A middleware receives the command before its handler does.",
				summary: `sent ${fact.command.type} to ${listenerName}.`,
			};
		case "MiddlewareContinued":
			return {
				tooltip: (
					<>
						{fact.work}. I tell {listener} to continue.
					</>
				),
				context:
					"This work happens before the handler, and no handler has to remember it. The price is that a handler's code does not show it.",
				summary: `told ${listenerName} to continue.`,
			};
		case "MiddlewareResumed":
			return {
				tooltip: <>I pass the answer back to {listener}.</>,
				context:
					"The answer goes back through each middleware in reverse order.",
				summary: `passed the answer back to ${listenerName}.`,
			};
		case "MiddlewareReturned":
			return {
				tooltip: (
					<>
						{fact.work}. I return the answer to {listener}.
					</>
				),
				context:
					"The answer comes back through the middleware, so it can also work after the command.",
				summary: `returned the answer to ${listenerName}.`,
			};
	}
}
