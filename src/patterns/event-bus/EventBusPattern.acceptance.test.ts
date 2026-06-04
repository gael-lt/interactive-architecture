import {describe, expect, it} from 'vitest';
import {Event} from "./Event.ts";
import type {EventHandler} from "./EventHandler.ts";
import {WhenShapeHasChangedDoSomething} from "./WhenShapeHasChangedDoSomething.tsx";
import {WhenShapeHasChangedDoSomethingElse} from "./WhenShapeHasChangedDoSomethingElse.tsx";
import {WhenColorHasChangedDoSomething} from "./WhenColorHasChangedDoSomething.tsx";
import {EventBus} from "./EventBus.tsx";
import {EventBusClient} from "./EventBusClient.tsx";
import {ExecutionContext} from "../ExecutionContext.ts";

class HandlerSpy<EventType extends Event> implements EventHandler<EventType> {
    private readonly handler
    private called = false

    public constructor(handler: EventHandler<EventType>) {
        this.handler = handler
    }

    public shouldHandle(event: EventType): boolean {
        return this.handler.shouldHandle(event)
    }

    public async handle(event: EventType): Promise<void> {
        this.called = true
        await this.handler.handle(event)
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

describe('EventBusPattern', () => {
    it('when the client dispatch a shape has changed event, the corresponding handlers are called', async () => {
        // given
        const context = autoResumingContext();

        const shapeHasChanged = new HandlerSpy(new WhenShapeHasChangedDoSomething(context))
        const secondShapeHasChanged = new HandlerSpy(new WhenShapeHasChangedDoSomethingElse(context))
        const changeColor = new HandlerSpy(new WhenColorHasChangedDoSomething(context))

        const eventBus = new EventBus(context)
        eventBus.register(shapeHasChanged)
        eventBus.register(secondShapeHasChanged)
        eventBus.register(changeColor)
        const client = new EventBusClient(context, eventBus)


        // when
        await client.onShapeHasChanged()

        // then
        expect(shapeHasChanged.haveBeenCalled()).toBe(true);
        expect(secondShapeHasChanged.haveBeenCalled()).toBe(true);
        expect(changeColor.haveBeenCalled()).toBe(false);
    })

    it('when the client dispatch a shape has changed event, the corresponding handler is called', async () => {
        // given
        const context = autoResumingContext();

        const shapeHasChanged = new HandlerSpy(new WhenShapeHasChangedDoSomething(context))
        const secondShapeHasChanged = new HandlerSpy(new WhenShapeHasChangedDoSomethingElse(context))
        const changeColor = new HandlerSpy(new WhenColorHasChangedDoSomething(context))

        const eventBus = new EventBus(context)
        eventBus.register(shapeHasChanged)
        eventBus.register(secondShapeHasChanged)
        eventBus.register(changeColor)
        const client = new EventBusClient(context, eventBus)

        // when
        await client.onColorHasChanged()

        // then
        expect(shapeHasChanged.haveBeenCalled()).toBe(false);
        expect(secondShapeHasChanged.haveBeenCalled()).toBe(false);
        expect(changeColor.haveBeenCalled()).toBe(true);
    })
})
