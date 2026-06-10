import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemQuery} from "./GetItemQuery.ts";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class GetItemHandler extends ArchitectureComponent implements QueryHandler<GetItemQuery, ItemResult> {
    public componentName = () => GetItemHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(query: GetItemQuery): boolean {
        return query instanceof GetItemQuery
    }

    public async handle(query: GetItemQuery): Promise<ItemResult> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            true,
        );
        return {shape: 'circle', color: 'cyan'}
    }

    private getTooltip(query: GetItemQuery) {
        return `The ${this.constructor.name} handles the ${query.constructor.name} query.`;
    }

    private getDetailedExplanation(query: GetItemQuery) {
        return <>
            <p>
                The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> executes the <span className={patternsStyles.query}>{query.constructor.name}</span> query — the place where the read
                operation actually happens.
            </p>
            <p>
                It returns an <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> containing the requested data.
            </p>
        </>
    }
}
