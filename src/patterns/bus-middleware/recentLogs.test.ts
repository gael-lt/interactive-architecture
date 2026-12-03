import { expect, it } from "vitest";
import type { BusMiddlewareFact } from "../../domain/bus-middleware/types.ts";
import { busMiddlewareActions, busMiddlewareDefinition } from "./index.ts";
import { findRecentLogs } from "./recentLogs.ts";

const LOGGING_ID = "LoggingMiddleware";

it("keeps the last two logs across actions", async () => {
	const facts: BusMiddlewareFact[] = [];
	const graph = busMiddlewareDefinition.createGraph((fact) => facts.push(fact));
	await busMiddlewareActions.changeShape.execute(graph);
	await busMiddlewareActions.changeColor.execute(graph);
	const history = facts.map((payload) => ({ payload }));
	const secondStart = facts.findLastIndex(
		(fact) => fact.kind === "MiddlewareContinued",
	);

	expect(findRecentLogs([], LOGGING_ID)).toEqual([]);
	expect(findRecentLogs(history.slice(0, secondStart + 1), LOGGING_ID)).toEqual(
		["ChangeShape finished", "ChangeColor started"],
	);
	expect(findRecentLogs(history, LOGGING_ID)).toEqual([
		"ChangeColor started",
		"ChangeColor finished",
	]);
	expect(findRecentLogs(history, "OtherMiddleware")).toEqual([]);
});
