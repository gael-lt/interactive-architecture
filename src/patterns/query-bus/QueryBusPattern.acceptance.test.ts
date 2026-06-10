import {describe, expect, it} from 'vitest';
import {Query} from "./Query.ts";
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemHandler} from "./GetItemHandler.tsx";
import {QueryBus} from "./QueryBus.tsx";
import {QueryBusClient} from "./QueryBusClient.tsx";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

class HandlerSpy<QueryType extends Query> implements QueryHandler<QueryType, ItemResult> {
    private readonly handler
    private called = false

    public constructor(handler: QueryHandler<QueryType, ItemResult>) {
        this.handler = handler
    }

    public shouldHandle(query: QueryType): boolean {
        return this.handler.shouldHandle(query)
    }

    public async handle(query: QueryType): Promise<ItemResult> {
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
    it('when the client asks for an item, the GetItemHandler is called', async () => {
        // given
        const context = autoResumingContext();

        const getItemHandler = new HandlerSpy(new GetItemHandler(context))
        const queryBus = new QueryBus(context)
        queryBus.register(getItemHandler)
        const client = new QueryBusClient(context, queryBus)

        // when
        await client.onGetItem()

        // then
        expect(getItemHandler.haveBeenCalled()).toBe(true);
    })

    it('when the client asks for an item, the result contains shape and color', async () => {
        // given
        const context = autoResumingContext();

        const getItemHandler = new HandlerSpy(new GetItemHandler(context))
        const queryBus = new QueryBus(context)
        queryBus.register(getItemHandler)
        const client = new QueryBusClient(context, queryBus)

        // when
        const result = await client.onGetItem()

        // then
        expect(result).toEqual({shape: 'circle', color: 'cyan'});
    })
})
