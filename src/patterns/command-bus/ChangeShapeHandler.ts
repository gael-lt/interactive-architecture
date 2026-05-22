import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public handle(_command: ChangeShape): void {
        // nothing to do here
    }
}