import { expect, it } from "vitest";
import { GetItemColorHandler } from "./GetItemColorHandler.ts";
import { GetItemColorQuery } from "./GetItemColorQuery.ts";
import { MiddlewareQueryBus } from "./MiddlewareQueryBus.ts";
import { QueryLoggingMiddleware } from "./QueryLoggingMiddleware.ts";
import type { QueryBusFact, QueryMiddlewareFact } from "./types.ts";

it("wraps the handler in its middleware and returns the answer", async () => {
	const facts: (QueryBusFact | QueryMiddlewareFact)[] = [];
	const observe = (fact: QueryBusFact | QueryMiddlewareFact) =>
		facts.push(fact);
	const bus = new MiddlewareQueryBus<unknown>(
		[new QueryLoggingMiddleware(observe)],
		observe,
	);
	bus.register(new GetItemColorHandler(() => 0.5));

	const color = await bus.dispatch(new GetItemColorQuery("item-1"));

	expect(color).toBe("emerald");
	expect(facts.map((fact) => fact.kind)).toEqual([
		"QueryReceived",
		"QueryPipelineStarted",
		"QueryMiddlewareCalled",
		"QueryMiddlewareContinued",
		"HandlerSelected",
		"QueryRouted",
		"QueryAnswered",
		"QueryMiddlewareResumed",
		"QueryMiddlewareReturned",
		"QueryResultReturned",
	]);
});
