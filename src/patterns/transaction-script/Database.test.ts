import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('Database', () => {
    it('saves and retrieves an item', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        const item = await db.getItem('item-1');

        expect(item).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });

    it('updates an existing item', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        await db.updateItem('item-1', 'circle', 'green');
        const item = await db.getItem('item-1');

        expect(item).toEqual({id: 'item-1', shape: 'circle', color: 'green'});
    });

    it('returns undefined for unknown items', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        const item = await db.getItem('unknown');

        expect(item).toBeUndefined();
    });

    it('exposes all items via getAllItems', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        await db.save({id: 'item-2', shape: 'triangle', color: 'violet'});

        expect(db.getAllItems()).toHaveLength(2);
    });
});
