import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('UpdateItemController', () => {
    it('persists the updated item to the database', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const controller = new UpdateItemController(context, db);
        await controller.updateItem('item-1', 'circle', 'green');

        const updated = await db.getItem('item-1');
        expect(updated).toEqual({id: 'item-1', shape: 'circle', color: 'green'});
    });
});
