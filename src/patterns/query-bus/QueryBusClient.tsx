import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {GetItemQuery} from "./GetItemQuery.ts";
import {QueryBus} from "./QueryBus.tsx";
import type {Query} from "./Query.ts";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class QueryBusClient extends ArchitectureComponent {
    public componentName = () => QueryBusClient.name;
    private readonly queryBus: QueryBus;

    constructor(context: ExecutionContext, queryBus: QueryBus) {
        super(context);
        this.queryBus = queryBus;
    }

    async onGetItem(): Promise<ItemResult> {
        const query = new GetItemQuery('item-1');
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );
        return this.queryBus.dispatch<ItemResult>(query);
    }

    private getTooltip(query: Query) {
        return `The client dispatches a ${query.constructor.name} query.`;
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
}
