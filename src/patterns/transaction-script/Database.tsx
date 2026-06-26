import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export interface ItemEntity {
    id: ItemId;
    shape: Shape;
    color: Color;
}

export type ItemsChangedListener = () => void;

export class Database extends ArchitectureComponent {
    public componentName = () => Database.name;
    private readonly items = new Map<ItemId, ItemEntity>();
    private readonly listeners: ItemsChangedListener[] = [];
    private snapshot: ItemEntity[] = [];
    private snapshotValid = false;

    constructor(context: ExecutionContext) {
        super(context);
    }

    subscribe(listener: ItemsChangedListener): () => void {
        this.listeners.push(listener);
        return () => {
            const index = this.listeners.indexOf(listener);
            if (index !== -1) {
                this.listeners.splice(index, 1);
            }
        };
    }

    private notify(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }

    async save(item: ItemEntity): Promise<void> {
        await this.explain(
            this.getSaveTooltip(item),
            this.getSaveDetailedExplanation(item),
            false,
        );
        this.items.set(item.id, item);
        this.snapshotValid = false;
        this.notify();
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getGetItemTooltip(id),
            this.getGetItemDetailedExplanation(),
            false,
        );
        return this.items.get(id);
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        const item: ItemEntity = {id, shape, color};
        await this.save(item);
    }

    getAllItems(): ItemEntity[] {
        if (!this.snapshotValid) {
            this.snapshot = Array.from(this.items.values());
            this.snapshotValid = true;
        }
        return this.snapshot;
    }

    private getSaveTooltip(item: ItemEntity): ReactNode {
        return <>The <span className={patternsStyles.database}>Database</span> saves <span className={patternsStyles.database}>{item.id}</span>.</>;
    }

    private getSaveDetailedExplanation(item: ItemEntity): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.database}>Database</span> persists the item <span className={patternsStyles.database}>{item.id}</span> with shape <span className={patternsStyles.database}>{item.shape}</span> and color <span className={patternsStyles.database}>{item.color}</span>.
            </p>
        </>;
    }

    private getGetItemTooltip(id: ItemId): ReactNode {
        return <>The <span className={patternsStyles.database}>Database</span> retrieves <span className={patternsStyles.database}>{id}</span>.</>;
    }

    private getGetItemDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.database}>Database</span> looks up the item by its identifier.
            </p>
        </>;
    }
}
