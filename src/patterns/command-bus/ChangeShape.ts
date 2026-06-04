import {Command} from "./Command.ts";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";

export class ChangeShape extends Command {
    public readonly id: ItemId
    public readonly shape: Shape

    public constructor(id: ItemId, shape: Shape) {
        super();
        this.id = id
        this.shape = shape
    }
}