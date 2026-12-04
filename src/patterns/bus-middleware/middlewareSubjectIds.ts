import type { MiddlewareFact } from "../../domain/bus-middleware/types.ts";

export function getMiddlewareSubjectIds(
	fact: MiddlewareFact,
	busId: string,
): readonly string[] {
	switch (fact.kind) {
		case "PipelineStarted":
			return [busId];
		case "MiddlewareCalled":
		case "MiddlewareResumed":
			return [busId, fact.middlewareId];
		case "MiddlewareContinued":
		case "MiddlewareReturned":
			return [fact.middlewareId, busId];
	}
}
