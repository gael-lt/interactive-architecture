import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {ReadItemController} from './ReadItemController.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('ReadItemController', () => {
    it('returns the item from the database', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const controller = new ReadItemController(context, db);
        const result = await controller.getItem('item-1');

        expect(result).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });

    it('returns undefined for unknown items', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        const controller = new ReadItemController(context, db);
        const result = await controller.getItem('unknown');

        expect(result).toBeUndefined();
    });
});
