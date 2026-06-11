import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class UpdateItemController extends ArchitectureComponent {
    public componentName = () => UpdateItemController.name;
    private readonly database: Database;

    constructor(context: ExecutionContext, database: Database) {
        super(context);
        this.database = database;
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        await this.explain(
            this.getTooltip(),
            this.getDetailedExplanation(),
            false,
        );

        await this.explain(
            this.getValidationTooltip(),
            this.getValidationDetailedExplanation(),
            false,
        );

        await this.database.updateItem(id, shape, color);
    }

    private getTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>UpdateItemController</span> starts the update transaction.</>;
    }

    private getDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.controller}>UpdateItemController</span> receives a request to update an item. This is a Transaction Script: a single procedure that handles the entire use case from start to finish.
            </p>
        </>;
    }

    private getValidationTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>UpdateItemController</span> validates the inputs.</>;
    }

    private getValidationDetailedExplanation(): ReactNode {
        return <>
            <p>
                Before persisting, the script validates that the provided shape and color are valid. In a real system, this might also check business rules, perform calculations, or call other services.
            </p>
        </>;
    }
}
