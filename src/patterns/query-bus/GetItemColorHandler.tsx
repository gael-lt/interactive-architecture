import type {ReactNode} from "react";
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemColorQuery} from "./GetItemColorQuery.ts";
import type {Color} from "../Color.ts";
import {COLORS} from "../Color.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class GetItemColorHandler extends ArchitectureComponent implements QueryHandler<GetItemColorQuery, Color> {
    public componentName = () => GetItemColorHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(query: GetItemColorQuery): boolean {
        return query instanceof GetItemColorQuery
    }

    public async handle(query: GetItemColorQuery): Promise<Color> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );
        return COLORS[Math.floor(Math.random() * COLORS.length)]
    }

    private getTooltip(query: GetItemColorQuery): ReactNode {
        return <>The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> handles the <span className={patternsStyles.query}>{query.constructor.name}</span> query.</>;
    }

    private getDetailedExplanation(query: GetItemColorQuery) {
        return <>
            <p>
                The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> executes the <span className={patternsStyles.query}>{query.constructor.name}</span> query — the place where the color read
                operation actually happens.
            </p>
            <p>
                It returns the <span className={patternsStyles.queryHandler}>color</span> requested by the query.
            </p>
        </>
    }
}
