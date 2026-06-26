import {describe, expect, it} from 'vitest';
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database} from "./Database.tsx";
import {UpdateItemController} from "./UpdateItemController.tsx";
import {ReadItemController} from "./ReadItemController.tsx";
import {TransactionScriptClient} from "./TransactionScriptClient.tsx";

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.autoResume = true;
    return context;
}

describe('TransactionScriptPattern', () => {
    describe('when the client reads an item', () => {
        it('the ReadItemController is called and returns the item', async () => {
            const context = autoResumingContext();
            const db = new Database(context);
            await db.save({id: 'item-1', shape: 'square', color: 'teal'});

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            const result = await client.getItem('item-1');

            expect(result).toEqual({id: 'item-1', shape: 'square', color: 'teal'});
        });

        it('returns undefined for unknown items', async () => {
            const context = autoResumingContext();
            const db = new Database(context);

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            const result = await client.getItem('unknown');

            expect(result).toBeUndefined();
        });
    });

    describe('when the client updates an item', () => {
        it('the UpdateItemController is called and persists the change', async () => {
            const context = autoResumingContext();
            const db = new Database(context);
            await db.save({id: 'item-1', shape: 'square', color: 'teal'});

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            await client.updateItem('item-1', 'circle', 'emerald');

            const updated = await db.getItem('item-1');
            expect(updated).toEqual({id: 'item-1', shape: 'circle', color: 'emerald'});
        });
    });

    describe('database seeding', () => {
        it('items can be seeded via save()', async () => {
            const context = autoResumingContext();
            const db = new Database(context);

            await db.save({id: 'item-1', shape: 'square', color: 'teal'});
            await db.save({id: 'item-2', shape: 'triangle', color: 'indigo'});

            expect(db.getAllItems()).toHaveLength(2);
            expect(await db.getItem('item-2')).toEqual({id: 'item-2', shape: 'triangle', color: 'indigo'});
        });
    });
});
