import {describe, expect, it} from 'vitest';
import {ExecutionContext} from './ExecutionContext.ts';

describe('ExecutionContext', () => {
    it('starts in an idle state', () => {
        const context = new ExecutionContext();

        expect(context.getState()).toEqual({pausedNodeId: null});
    });

    it('explain pauses on the given node with the given text, detailed explanation and returns a pending promise', async () => {
        const context = new ExecutionContext();

        const promise = context.explain('client', 'dispatch the command', 'detailed body', false);

        expect(context.getState()).toEqual({
            pausedNodeId: 'client',
            tooltip:'dispatch the command',
            detailedExplanation: 'detailed body',
            isLast: false,
        });

        let resolved = false;
        promise.then(() => { resolved = true; });
        await Promise.resolve();
        expect(resolved).toBe(false);
    });

    it('explain marks the state as last when isLast is true', () => {
        const context = new ExecutionContext();

        context.explain('handler', 'handle the command', 'detailed body', true);

        expect(context.getState()).toEqual({
            pausedNodeId: 'handler',
            tooltip:'handle the command',
            detailedExplanation: 'detailed body',
            isLast: true,
        });
    });

    it('resume resolves the pending promise and clears the state', async () => {
        const context = new ExecutionContext();
        const promise = context.explain('client', 'dispatch the command', 'detailed body', false);

        context.resume();

        await expect(promise).resolves.toBeUndefined();
        expect(context.getState()).toEqual({pausedNodeId: null});
    });

    it('resume clears detailedExplanation along with the rest of the paused state', () => {
        const context = new ExecutionContext();
        context.explain('client', 'dispatch the command', 'detailed body', false);

        context.resume();

        const state = context.getState();
        expect(state).not.toHaveProperty('detailedExplanation');
    });

    it('notifies subscribers on explain and on resume', () => {
        const context = new ExecutionContext();
        let callCount = 0;
        const listener = () => { callCount++; };
        context.subscribe(listener);

        context.explain('client', 'first', null, false);
        context.resume();

        expect(callCount).toBe(2);
    });

    it('stops notifying after unsubscribe', () => {
        const context = new ExecutionContext();
        let called = false;
        const listener = () => { called = true; };
        const unsubscribe = context.subscribe(listener);

        unsubscribe();
        context.explain('client', 'first', null, false);

        expect(called).toBe(false);
    });

    it('throws when explain is called while already paused', () => {
        const context = new ExecutionContext();
        context.explain('client', 'first', null, false);

        expect(() => context.explain('bus', 'second', null, false))
            .toThrow('ExecutionContext is already paused');
    });
});
