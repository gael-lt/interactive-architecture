import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";

export class ChangeColorHandler implements CommandHandler<ChangeColor> {

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public handle(_command: ChangeColor): void {
        // nothing to do here
    }
}