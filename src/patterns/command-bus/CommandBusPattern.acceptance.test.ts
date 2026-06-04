import {describe, expect, it} from 'vitest';
import {Command} from "./Command.ts";
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShapeHandler} from "./ChangeShapeHandler.tsx";
import {ChangeColorHandler} from "./ChangeColorHandler.tsx";
import {CommandBus} from "./CommandBus.tsx";
import {CommandBusClient} from "./CommandBusClient.tsx";
import {ExecutionContext} from "../ExecutionContext.ts";

class HandlerSpy<CommandType extends Command> implements CommandHandler<CommandType> {
    private readonly handler
    private called = false

    public constructor(changeShapeHandler: CommandHandler<CommandType>) {
        this.handler = changeShapeHandler
    }

    public shouldHandle(command: CommandType): boolean {
        return this.handler.shouldHandle(command)
    }

    public async handle(command: CommandType): Promise<void> {
        this.called = true
        await this.handler.handle(command)
    }

    haveBeenCalled = () => this.called
}

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('CommandBusPattern', () => {
    it('when the client change the shape, the change shape command handler is called', async () => {
        // given
        const context = autoResumingContext();

        const changeShape = new HandlerSpy(new ChangeShapeHandler(context))
        const changeColor = new HandlerSpy(new ChangeColorHandler(context))

        const commandBus = new CommandBus(context)
        commandBus.register(changeShape)
        commandBus.register(changeColor)
        const client = new CommandBusClient(context, commandBus)


        // when
        await client.onChangeShape()

        // then
        expect(changeShape.haveBeenCalled()).toBe(true);
        expect(changeColor.haveBeenCalled()).toBe(false);
    })

    it('when the client change the color, the change color command handler is called', async () => {
        // given
        const context = autoResumingContext();

        const changeShape = new HandlerSpy(new ChangeShapeHandler(context))
        const changeColor = new HandlerSpy(new ChangeColorHandler(context))

        const commandBus = new CommandBus(context)
        commandBus.register(changeShape)
        commandBus.register(changeColor)

        const client = new CommandBusClient(context, commandBus)

        // when
        await client.onChangeColor()

        // then
        expect(changeShape.haveBeenCalled()).toBe(false);
        expect(changeColor.haveBeenCalled()).toBe(true);
    })
})
