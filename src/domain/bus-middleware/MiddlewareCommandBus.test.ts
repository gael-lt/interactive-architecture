import { expect, it } from "vitest";
import { ChangeShape } from "../command-bus/ChangeShape.ts";
import { ChangeShapeHandler } from "../command-bus/ChangeShapeHandler.ts";
import { LoggingMiddleware } from "./LoggingMiddleware.ts";
import { MiddlewareCommandBus } from "./MiddlewareCommandBus.ts";
import type { BusMiddlewareFact } from "./types.ts";

it("wraps the handler in its middleware", async () => {
	const facts: BusMiddlewareFact[] = [];
	const observe = (fact: BusMiddlewareFact) => facts.push(fact);
	const bus = new MiddlewareCommandBus<void>(
		[new LoggingMiddleware<void>(observe)],
		observe,
	);
	bus.register(new ChangeShapeHandler());

	await bus.dispatch(new ChangeShape("item-1", "circle"));

	expect(facts.map((fact) => fact.kind)).toEqual([
		"CommandReceived",
		"PipelineStarted",
		"MiddlewareCalled",
		"MiddlewareContinued",
		"HandlerSelected",
		"CommandRouted",
		"CommandHandled",
		"MiddlewareResumed",
		"MiddlewareReturned",
		"CommandConfirmed",
	]);
});
