import {CommandBus} from "./CommandBus.tsx";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";
import {clientStep} from "./CommandBusExplanations.tsx";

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
            clientStep.tooltip('ChangeShape'),
            clientStep.detailedExplanation('ChangeShape'),
            false,
        );
        await this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    async onChangeColor(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            clientStep.tooltip(...['ChangeColor']),
            clientStep.detailedExplanation(...['ChangeColor']),
            false,
        );
        await this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
