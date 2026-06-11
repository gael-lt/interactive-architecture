import {describe, expect, it, vi} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';
import {ReadItemController} from './ReadItemController.tsx';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('TransactionScriptClient', () => {
    it('delegates update to the update controller', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const updateController = new UpdateItemController(context, db);
        const readController = new ReadItemController(context, db);
        const client = new TransactionScriptClient(context, updateController, readController);

        const spy = vi.spyOn(updateController, 'updateItem');
        await client.updateItem('item-1', 'circle', 'green');

        expect(spy).toHaveBeenCalledWith('item-1', 'circle', 'green');
        spy.mockRestore();
    });

    it('delegates read to the read controller and returns the result', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const updateController = new UpdateItemController(context, db);
        const readController = new ReadItemController(context, db);
        const client = new TransactionScriptClient(context, updateController, readController);

        const result = await client.getItem('item-1');

        expect(result).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });
});
