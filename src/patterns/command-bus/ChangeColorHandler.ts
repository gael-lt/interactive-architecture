import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";

export class ChangeColorHandler implements CommandHandler<ChangeColor> {

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    public handle(command: ChangeColor): void {
        console.log(command)
    }
}