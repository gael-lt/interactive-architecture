import patternsStyles from "../Explanation.module.css";
import type { PatternExplanation } from "../explanationTypes.ts";
import { type QueryBusEvent, queryBusComponentIds } from "./types.ts";

const handlerNames: Readonly<Record<string, string>> = {
	[queryBusComponentIds.colorHandler]: "GetItemColorHandler",
	[queryBusComponentIds.shapeHandler]: "GetItemShapeHandler",
};

function getHandlerName(handlerId: string): string {
	return handlerNames[handlerId] ?? handlerId;
}

export function getQueryBusExplanation(
	event: QueryBusEvent,
): PatternExplanation {
	const fact = event.payload;

	switch (fact.kind) {
		case "QueryDispatched":
			return {
				anchorId: queryBusComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.client}>client</span> dispatches
						a <span className={patternsStyles.query}>{fact.query.type}</span>{" "}
						query.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.client}>client</span> builds a{" "}
							<span className={patternsStyles.query}>{fact.query.type}</span>{" "}
							query carrying the target item id, then hands it to the{" "}
							<span className={patternsStyles.queryBus}>Query Bus</span>.
						</p>
						<p>
							The <span className={patternsStyles.client}>client</span> never
							knows which{" "}
							<span className={patternsStyles.queryHandler}>handler</span> will
							run. It only knows how to describe the read request as a{" "}
							<span className={patternsStyles.query}>query</span> object.
						</p>
					</>
				),
				summary: `Client dispatched ${fact.query.type}.`,
			};
		case "QueryRouted": {
			const handlerName = getHandlerName(fact.handlerId);
			return {
				anchorId: queryBusComponentIds.bus,
				tooltip: (
					<>
						The <span className={patternsStyles.queryBus}>Query Bus</span>{" "}
						routes the{" "}
						<span className={patternsStyles.query}>{fact.query.type}</span>{" "}
						query to the corresponding{" "}
						<span className={patternsStyles.queryHandler}>Query Handler</span>.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.queryBus}>bus</span> routes
							the{" "}
							<span className={patternsStyles.query}>{fact.query.type}</span>{" "}
							query to{" "}
							<span className={patternsStyles.queryHandler}>{handlerName}</span>
							. Each <span className={patternsStyles.query}>query</span> can
							only be matched to a single{" "}
							<span className={patternsStyles.queryHandler}>handler</span>.
						</p>
						<p>
							This indirection keeps producers and consumers decoupled, so
							either side can evolve independently without affecting the other.
						</p>
					</>
				),
				summary: `Query Bus selected ${handlerName} for ${fact.query.type}.`,
			};
		}
		case "QueryAnswered": {
			const handlerName = getHandlerName(fact.handlerId);
			return {
				anchorId: fact.handlerId,
				tooltip: (
					<>
						The{" "}
						<span className={patternsStyles.queryHandler}>{handlerName}</span>{" "}
						handles the{" "}
						<span className={patternsStyles.query}>{fact.query.type}</span>{" "}
						query.
					</>
				),
				detailed: (
					<>
						<p>
							<span className={patternsStyles.queryHandler}>{handlerName}</span>{" "}
							executes the{" "}
							<span className={patternsStyles.query}>{fact.query.type}</span>{" "}
							query — the place where the read operation actually happens.
						</p>
						<p>
							It returns the requested answer to the{" "}
							<span className={patternsStyles.queryBus}>Query Bus</span>, which
							will carry it back to the client.
						</p>
					</>
				),
				summary: `${handlerName} answered ${fact.query.type}.`,
			};
		}
		case "QueryResultReturned":
			return {
				anchorId: queryBusComponentIds.bus,
				tooltip: (
					<>
						The <span className={patternsStyles.queryBus}>Query Bus</span>{" "}
						forwards the{" "}
						<span className={patternsStyles.queryHandler}>result</span> back to
						the <span className={patternsStyles.client}>client</span>.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.queryHandler}>handler</span>{" "}
							has finished answering the{" "}
							<span className={patternsStyles.query}>{fact.query.type}</span>.
							The <span className={patternsStyles.queryBus}>bus</span> now
							carries the result back to the{" "}
							<span className={patternsStyles.client}>client</span> that asked
							for it.
						</p>
						<p>
							The client receives the data without ever knowing which handler
							produced it, keeping producer and consumer decoupled on both the
							outbound and return paths.
						</p>
					</>
				),
				summary: `Query Bus returned the ${fact.query.type} result to the client.`,
			};
		case "QueryResultReceived":
			return {
				anchorId: queryBusComponentIds.client,
				tooltip: (
					<>
						The <span className={patternsStyles.client}>client</span> receives
						the <span className={patternsStyles.queryHandler}>result</span> from
						the <span className={patternsStyles.queryBus}>Query Bus</span>.
					</>
				),
				detailed: (
					<>
						<p>
							The <span className={patternsStyles.client}>client</span> has
							received the answer to its{" "}
							<span className={patternsStyles.query}>{fact.query.type}</span>:{" "}
							<strong>{String(fact.result)}</strong>.
						</p>
						<p>
							The data travelled through the{" "}
							<span className={patternsStyles.queryBus}>Query Bus</span> and
							back, without the client ever knowing which{" "}
							<span className={patternsStyles.queryHandler}>handler</span>{" "}
							produced it.
						</p>
					</>
				),
				summary: `Client received ${String(fact.result)}.`,
			};
	}
}
