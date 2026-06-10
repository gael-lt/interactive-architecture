import type {ReactNode} from "react";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {GetItemColorQuery} from "./GetItemColorQuery.ts";
import {GetItemShapeQuery} from "./GetItemShapeQuery.ts";
import {QueryBus} from "./QueryBus.tsx";
import type {Query} from "./Query.ts";
import type {Color} from "../Color.ts";
import type {Shape} from "../Shape.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class QueryBusClient extends ArchitectureComponent {
    public componentName = () => QueryBusClient.name;
    private readonly queryBus: QueryBus;

    constructor(context: ExecutionContext, queryBus: QueryBus) {
        super(context);
        this.queryBus = queryBus;
    }

    async onGetItemColor(): Promise<Color> {
        const query = new GetItemColorQuery('item-1');
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );

        const result = await this.queryBus.dispatch<Color>(query);
        await this.explain(
            this.getReturnTooltip(),
            this.getReturnDetailedExplanation(query),
            true,
        );
        return result
    }

    async onGetItemShape(): Promise<Shape> {
        const query = new GetItemShapeQuery('item-1');
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );
        const result = await this.queryBus.dispatch<Shape>(query);
        await this.explain(
            this.getReturnTooltip(),
            this.getReturnDetailedExplanation(query),
            true,
        );
        return result
    }

    private getTooltip(query: Query): ReactNode {
        return <>The <span className={patternsStyles.client}>client</span> dispatches a <span className={patternsStyles.query}>{query.constructor.name}</span> query.</>;
    }

    private getDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.client}>client</span> builds a <span className={patternsStyles.query}>{query.constructor.name}</span> query carrying the
                target item id, then hands it to the <span className={patternsStyles.queryBus}>Query Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.client}>client</span> never knows which <span className={patternsStyles.queryHandler}>handler</span> will run. It only knows how to
                describe the read request as a <span className={patternsStyles.query}>query</span> object.
            </p>
        </>
    }

    private getReturnTooltip(): ReactNode {
        return <>The <span className={patternsStyles.client}>client</span> receives the <span className={patternsStyles.queryHandler}>result</span> from the <span className={patternsStyles.queryBus}>Query Bus</span>.</>;
    }

    private getReturnDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.client}>client</span> has received the answer to its <span className={patternsStyles.query}>{query.constructor.name}</span>.
            </p>
            <p>
                The data travelled through the <span className={patternsStyles.queryBus}>Query Bus</span> and back, without the client ever knowing which <span className={patternsStyles.queryHandler}>handler</span> produced it.
            </p>
        </>
    }
}
