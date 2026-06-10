import type {ReactNode} from "react";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {Query} from "./Query.ts";
import type {QueryHandler} from "./QueryHandler.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class QueryBus extends ArchitectureComponent {
    public componentName = () => QueryBus.name;
    private readonly handlers = new Set<QueryHandler<object, unknown>>()

    constructor(context: ExecutionContext) {
        super(context);
    }

    register(handler: QueryHandler<object, unknown>) {
        this.handlers.add(handler)
    }

    async dispatch<ResultType>(query: Query): Promise<ResultType> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(query)) {
                const result = await handler.handle(query) as Promise<ResultType>
                await this.explain(
                    this.getReturnTooltip(),
                    this.getReturnDetailedExplanation(query),
                    false,
                )
                return result
            }
        }

        throw new Error(`No handler found for query ${query.constructor.name}`)
    }

    private getTooltip(query: Query): ReactNode {
        return <>The <span className={patternsStyles.queryBus}>Query Bus</span> routes the <span className={patternsStyles.query}>{query.constructor.name}</span> query to the corresponding <span className={patternsStyles.queryHandler}>Query Handler</span>.</>;
    }

    private getDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.queryBus}>bus</span> routes the <span className={patternsStyles.query}>{query.constructor.name}</span> query to the corresponding <span className={patternsStyles.queryHandler}>handler</span>.
                Each <span className={patternsStyles.query}>query</span> can only be matched to a single <span className={patternsStyles.queryHandler}>handler</span>.
            </p>
            <p>
                This indirection is the whole point of the pattern: producers
                and consumers remain fully decoupled, so either side can evolve
                independently without affecting the other.
            </p>
        </>
    }

    private getReturnTooltip(): ReactNode {
        return <>The <span className={patternsStyles.queryBus}>Query Bus</span> forwards the <span className={patternsStyles.queryHandler}>result</span> back to the <span className={patternsStyles.client}>client</span>.</>;
    }

    private getReturnDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.queryHandler}>handler</span> has finished answering the <span className={patternsStyles.query}>{query.constructor.name}</span>. The <span className={patternsStyles.queryBus}>bus</span> now carries the result back to the <span className={patternsStyles.client}>client</span> that asked for it.
            </p>
            <p>
                The client receives the data without ever knowing which handler produced it, keeping producer and consumer decoupled on both the outbound and the return path.
            </p>
        </>
    }
}
