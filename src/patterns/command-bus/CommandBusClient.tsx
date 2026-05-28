import {CommandBus} from "./CommandBus.tsx";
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
            <>
                <p>
                    The client builds a <code>ChangeShape</code> command carrying the
                    target item id and the new shape, then hands it to the Command Bus.
                </p>
                <p>
                    The client never knows which handler will run. It only knows how to
                    describe the intent as a command object.
                </p>
            </>,
            false,
        );
        await this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    async onChangeColor(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeColor command.',
            <>
                <p>
                    The client builds a <code>ChangeColor</code> command carrying the
                    target item id and the new color, then hands it to the Command Bus.
                </p>
                <p>
                    Same shape as the shape-change path: produce a command, hand it off,
                    let the bus find the right handler.
                </p>
            </>,
            false,
        );
        await this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
