import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    public handle(command: ChangeShape): void {
        console.log(command)
    }
}