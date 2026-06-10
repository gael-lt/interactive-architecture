import type {ReactNode} from "react";
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemShapeQuery} from "./GetItemShapeQuery.ts";
import type {Shape} from "../Shape.ts";
import {SHAPES} from "../Shape.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class GetItemShapeHandler extends ArchitectureComponent implements QueryHandler<GetItemShapeQuery, Shape> {
    public componentName = () => GetItemShapeHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(query: GetItemShapeQuery): boolean {
        return query instanceof GetItemShapeQuery
    }

    public async handle(query: GetItemShapeQuery): Promise<Shape> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );
        return SHAPES[Math.floor(Math.random() * SHAPES.length)]
    }

    private getTooltip(query: GetItemShapeQuery): ReactNode {
        return <>The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> handles the <span className={patternsStyles.query}>{query.constructor.name}</span> query.</>;
    }

    private getDetailedExplanation(query: GetItemShapeQuery) {
        return <>
            <p>
                The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> executes the <span className={patternsStyles.query}>{query.constructor.name}</span> query — the place where the shape read
                operation actually happens.
            </p>
            <p>
                It returns the <span className={patternsStyles.queryHandler}>shape</span> requested by the query.
            </p>
        </>
    }
}
