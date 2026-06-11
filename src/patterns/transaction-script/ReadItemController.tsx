import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database} from "./Database.tsx";
import type {ItemEntity} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class ReadItemController extends ArchitectureComponent {
    public componentName = () => ReadItemController.name;
    private readonly database: Database;

    constructor(context: ExecutionContext, database: Database) {
        super(context);
        this.database = database;
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getTooltip(),
            this.getDetailedExplanation(),
            false,
        );

        return this.database.getItem(id);
    }

    private getTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>ReadItemController</span> starts the read transaction.</>;
    }

    private getDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.controller}>ReadItemController</span> receives a request to read an item. Like the update script, this is a standalone Transaction Script that handles a single use case.
            </p>
        </>;
    }
}
