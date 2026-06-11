import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {UpdateItemController} from "./UpdateItemController.tsx";
import {ReadItemController} from "./ReadItemController.tsx";
import type {ItemEntity} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class TransactionScriptClient extends ArchitectureComponent {
    public componentName = () => TransactionScriptClient.name;
    private readonly updateController: UpdateItemController;
    private readonly readController: ReadItemController;

    constructor(context: ExecutionContext, updateController: UpdateItemController, readController: ReadItemController) {
        super(context);
        this.updateController = updateController;
        this.readController = readController;
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        await this.explain(
            this.getUpdateTooltip(),
            this.getUpdateDetailedExplanation(),
            false,
        );
        await this.updateController.updateItem(id, shape, color);
        await this.explain(
            this.getUpdateCompleteTooltip(),
            this.getUpdateCompleteDetailedExplanation(),
            true,
        );
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getGetTooltip(),
            this.getGetDetailedExplanation(),
            false,
        );
        const result = await this.readController.getItem(id);
        await this.explain(
            this.getGetCompleteTooltip(result),
            this.getGetCompleteDetailedExplanation(result),
            true,
        );
        return result;
    }

    private getUpdateTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> starts an <span className={patternsStyles.transactionClient}>update</span> transaction.</>;
    }

    private getUpdateDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> initiates an update request. It will be handled by a Transaction Script that manages the entire use case.
            </p>
        </>;
    }

    private getUpdateCompleteTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> update is <span className={patternsStyles.transactionClient}>complete</span>.</>;
    }

    private getUpdateCompleteDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> has received confirmation that the update completed successfully.
            </p>
        </>;
    }

    private getGetTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> requests an item <span className={patternsStyles.transactionClient}>read</span>.</>;
    }

    private getGetDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> initiates a read request. A different Transaction Script will handle this use case.
            </p>
        </>;
    }

    private getGetCompleteTooltip(result: ItemEntity | undefined): ReactNode {
        return result !== undefined
            ? <>The <span className={patternsStyles.transactionClient}>Client</span> received the item.</>
            : <>The <span className={patternsStyles.transactionClient}>Client</span> received no item.</>;
    }

    private getGetCompleteDetailedExplanation(result: ItemEntity | undefined): ReactNode {
        return result !== undefined
            ? <>
                <p>
                    The <span className={patternsStyles.transactionClient}>client</span> received the requested item from the read transaction script.
                </p>
            </>
            : <>
                <p>
                    The item was not found in the database.
                </p>
            </>;
    }
}
