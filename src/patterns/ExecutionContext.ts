import type {ReactNode} from 'react';

export type ExecutionState =
    | { pausedNodeId: null }
    | { pausedNodeId: string; tooltip: ReactNode; detailedExplanation: ReactNode; isLast: boolean };

export class ExecutionContext {
    private state: ExecutionState = {pausedNodeId: null};
    private readonly listeners = new Set<() => void>();
    private pendingResolve: (() => void) | null = null;

    public autoResume: boolean = false;

    public explain(
        nodeId: string,
        tooltip: ReactNode,
        detailedExplanation: ReactNode,
        isLast: boolean,
    ): Promise<void> {
        if (this.autoResume) {
            return Promise.resolve()
        }

        if (this.state.pausedNodeId !== null) {
            throw new Error('ExecutionContext is already paused');
        }
        this.state = {pausedNodeId: nodeId, tooltip: tooltip, detailedExplanation, isLast};
        const promise = new Promise<void>(resolve => {
            this.pendingResolve = resolve;
        });
        this.notify();
        return promise;
    }

    public resume(): void {
        const resolve = this.pendingResolve;
        this.pendingResolve = null;
        this.state = {pausedNodeId: null};
        this.notify();
        if (resolve !== null) {
            resolve();
        }
    }

    public getState = (): ExecutionState => {
        return this.state;
    };

    public subscribe = (listener: () => void): (() => void) => {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    };

    private notify(): void {
        this.listeners.forEach(listener => listener());
    }
}
