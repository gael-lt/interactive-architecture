import {Query} from "./Query.ts";
import type {ItemId} from "../ItemId.ts";

export class GetItemColorQuery extends Query {
    public readonly id: ItemId

    public constructor(id: ItemId) {
        super();
        this.id = id
    }
}
