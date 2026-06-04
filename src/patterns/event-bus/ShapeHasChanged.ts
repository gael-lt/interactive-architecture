import {Event} from "./Event.ts";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";

export class ShapeHasChanged extends Event {
    public readonly id: ItemId
    public readonly shape: Shape

    public constructor(id: ItemId, shape: Shape) {
        super();
        this.id = id
        this.shape = shape
    }
}