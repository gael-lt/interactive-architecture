import {describe, expect, it} from 'vitest';
import {Command} from "./Command.ts";
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShapeHandler} from "./ChangeShapeHandler.ts";
import {ChangeColorHandler} from "./ChangeColorHandler.ts";
import {CommandBus} from "./CommandBus.ts";
import {CommandBusClient} from "./CommandBusClient.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

class HandlerSpy<CommandType extends Command> implements CommandHandler<CommandType> {
    private readonly handler
    private called = false

    public constructor(changeShapeHandler: CommandHandler<CommandType>) {
        this.handler = changeShapeHandler
    }

    public shouldHandle(command: CommandType): boolean {
        return this.handler.shouldHandle(command)
    }

    public handle(command: CommandType): void {
        this.called = true
        this.handler.handle(command)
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

        const changeShape = new HandlerSpy(new ChangeShapeHandler())
        const changeColor = new HandlerSpy(new ChangeColorHandler())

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

        const changeShape = new HandlerSpy(new ChangeShapeHandler())
        const changeColor = new HandlerSpy(new ChangeColorHandler())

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
