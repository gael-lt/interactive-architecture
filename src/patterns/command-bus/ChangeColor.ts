import {Command} from "./Command.ts";
import type {ItemId} from "../ItemId.ts";
import type {Color} from "../Color.ts";

export class ChangeColor extends Command {
    public readonly id: ItemId
    public readonly color: Color

    public constructor(id: ItemId, color: Color) {
        super();
        this.id = id
        this.color = color
    }
}