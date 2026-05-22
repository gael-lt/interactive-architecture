import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";

export class CommandBusClient {
    private commandBus: CommandBus;

    constructor(commandBus: CommandBus) {
        this.commandBus = commandBus;
    }

    onChangeShape() {
        this.commandBus.dispatch(new ChangeShape('item-1', 'circle'))
    }

    onChangeColor() {
        this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'))
    }
}