import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    private readonly commandBus: CommandBus;
    private readonly context: ExecutionContext;
    private readonly nodeId: string;

    constructor(commandBus: CommandBus, context: ExecutionContext, nodeId: string) {
        this.commandBus = commandBus;
        this.context = context;
        this.nodeId = nodeId;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command. The bus will route it to the handler that accepts it.',
        );
        this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    onChangeColor() {
        this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
