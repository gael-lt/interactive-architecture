import {describe, expect, it} from 'vitest';
import {Query} from "./Query.ts";
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemColorHandler} from "./GetItemColorHandler.tsx";
import {COLORS} from "../Color.ts";
import {SHAPES} from "../Shape.ts";
import {GetItemShapeHandler} from "./GetItemShapeHandler.tsx";
import {QueryBus} from "./QueryBus.tsx";
import {QueryBusClient} from "./QueryBusClient.tsx";
import {ExecutionContext} from "../ExecutionContext.ts";

class HandlerSpy<QueryType extends Query, ResultType> implements QueryHandler<QueryType, ResultType> {
    private readonly handler
    private called = false

    public constructor(handler: QueryHandler<QueryType, ResultType>) {
        this.handler = handler
    }

    public shouldHandle(query: QueryType): boolean {
        return this.handler.shouldHandle(query)
    }

    public async handle(query: QueryType): Promise<ResultType> {
        this.called = true
        return this.handler.handle(query)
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

describe('QueryBusPattern', () => {
    describe('when the client asks for a color', () => {
        it('the GetItemColorHandler is called', async () => {
            // given
            const context = autoResumingContext();

            const getItemColorHandler = new HandlerSpy(new GetItemColorHandler(context))
            const getItemShapeHandler = new HandlerSpy(new GetItemShapeHandler(context))
            const queryBus = new QueryBus(context)
            queryBus.register(getItemColorHandler)
            queryBus.register(getItemShapeHandler)
            const client = new QueryBusClient(context, queryBus)

            // when
            await client.onGetItemColor()

            // then
            expect(getItemColorHandler.haveBeenCalled()).toBe(true);
            expect(getItemShapeHandler.haveBeenCalled()).toBe(false);
        })

        it('the result is the color', async () => {
            // given
            const context = autoResumingContext();

            const getItemColorHandler = new HandlerSpy(new GetItemColorHandler(context))
            const getItemShapeHandler = new HandlerSpy(new GetItemShapeHandler(context))
            const queryBus = new QueryBus(context)
            queryBus.register(getItemColorHandler)
            queryBus.register(getItemShapeHandler)
            const client = new QueryBusClient(context, queryBus)

            // when
            const result = await client.onGetItemColor()

            // then
            expect(COLORS).toContain(result);
        })
    })

    describe('when the client asks for a shape', () => {
        it('the GetItemShapeHandler is called', async () => {
            // given
            const context = autoResumingContext();

            const getItemColorHandler = new HandlerSpy(new GetItemColorHandler(context))
            const getItemShapeHandler = new HandlerSpy(new GetItemShapeHandler(context))
            const queryBus = new QueryBus(context)
            queryBus.register(getItemColorHandler)
            queryBus.register(getItemShapeHandler)
            const client = new QueryBusClient(context, queryBus)

            // when
            await client.onGetItemShape()

            // then
            expect(getItemShapeHandler.haveBeenCalled()).toBe(true);
            expect(getItemColorHandler.haveBeenCalled()).toBe(false);
        })

        it('the result is the shape', async () => {
            // given
            const context = autoResumingContext();

            const getItemColorHandler = new HandlerSpy(new GetItemColorHandler(context))
            const getItemShapeHandler = new HandlerSpy(new GetItemShapeHandler(context))
            const queryBus = new QueryBus(context)
            queryBus.register(getItemColorHandler)
            queryBus.register(getItemShapeHandler)
            const client = new QueryBusClient(context, queryBus)

            // when
            const result = await client.onGetItemShape()

            // then
            expect(SHAPES).toContain(result);
        })
    })
})
