import {ExecutionContext} from "./ExecutionContext.ts";
import type {ReactNode} from "react";

export abstract class ArchitectureComponent {
    abstract componentName(): string;

    private readonly context: ExecutionContext;

    protected constructor(context: ExecutionContext) {
        this.context = context;
    }

    protected explain =
        (tooltip: ReactNode, detailedExplanation: ReactNode, isLast: boolean) => this.context.explain(this.componentName(), tooltip, detailedExplanation, isLast)

}