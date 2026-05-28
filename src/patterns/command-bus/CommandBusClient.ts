import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    public readonly nodeId = 'client';
    private readonly context: ExecutionContext;
    private readonly commandBus: CommandBus;

    constructor(context: ExecutionContext, commandBus: CommandBus) {
        this.commandBus = commandBus;
        this.context = context;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command.',
            null,
            false,
        );
        await this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    async onChangeColor() {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeColor command.',
            null,
            false,
        );
        await this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
