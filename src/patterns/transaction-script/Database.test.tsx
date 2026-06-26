import {describe, expect, it} from 'vitest';
import {render} from '@testing-library/react';
import {useSyncExternalStore} from 'react';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';

function EmptyDatabaseConsumer({database}: { database: Database }) {
    useSyncExternalStore(
        (callback) => database.subscribe(callback),
        () => database.getAllItems(),
    );
    return null;
}

describe('Database', () => {
    describe('snapshot contract for useSyncExternalStore', () => {
        it('returns the same reference across calls when the database is empty', () => {
            const context = new ExecutionContext();
            context.autoResume = true;
            const database = new Database(context);

            const firstCall = database.getAllItems();
            const secondCall = database.getAllItems();

            expect(firstCall).toBe(secondCall);
        });

        it('renders an empty database through useSyncExternalStore without infinite re-renders', () => {
            const context = new ExecutionContext();
            context.autoResume = true;
            const database = new Database(context);

            expect(() => render(<EmptyDatabaseConsumer database={database} />)).not.toThrow();
        });
    });
});
