import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    private readonly commandBus: CommandBus;
    private readonly context: ExecutionContext;
    public readonly nodeId = 'client';

    constructor(context: ExecutionContext, commandBus: CommandBus) {
        this.commandBus = commandBus;
        this.context = context;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command.',
        );
        this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    onChangeColor() {
        this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
