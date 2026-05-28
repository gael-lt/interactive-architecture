# Side Detail Panel — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a right-side detail panel to the Command Bus pattern page that mirrors each paused step with a longer, JSX-authored explanation. Always visible, user-collapsible, with a static "About the Command Bus" intro shown when no step is paused.

**Architecture:** Extend `ExecutionContext.explain()` to carry a `detailedExplanation: ReactNode` alongside the existing short text. A new `DetailPanel` component subscribes to the same `ExecutionContext` store as `ExplainTooltip` and renders either the paused step's detailed explanation or the static `CommandBusIntro` block when idle. `CommandBusPatternDiagram` holds the layout (diagram on the left, panel on the right) and the local `collapsed` UI state.

**Tech Stack:** React 19, `@xyflow/react` 12, TypeScript, CSS Modules, Vitest.

**Spec:** `docs/superpowers/specs/2026-05-28-side-detail-panel-design.md`

---

## File Map

**Create:**
- `src/patterns/command-bus/CommandBusIntro.tsx` — static JSX intro shown when idle.
- `src/patterns/command-bus/CommandBusIntro.module.css` — intro styling.
- `src/patterns/command-bus/DetailPanel.tsx` — store subscriber + collapse chrome.
- `src/patterns/command-bus/DetailPanel.module.css` — panel styles, collapse animation, content typography.

**Modify:**
- `src/patterns/command-bus/ExecutionContext.ts` — `explain()` gains a `detailedExplanation: ReactNode` parameter; `ExecutionState` paused variant carries it.
- `src/patterns/command-bus/ExecutionContext.test.ts` — assertions on the new state field and the new `explain()` signature.
- `src/patterns/command-bus/CommandBusClient.ts` — both `explain()` calls receive JSX detail.
- `src/patterns/command-bus/CommandBus.ts` — `dispatch()`'s `explain()` call receives JSX detail.
- `src/patterns/command-bus/ChangeShapeHandler.ts` — `handle()`'s `explain()` call receives JSX detail.
- `src/patterns/command-bus/ChangeColorHandler.ts` — `handle()`'s `explain()` call receives JSX detail.
- `src/patterns/command-bus/CommandBusPatternDiagram.tsx` — flex row wrapping the diagram and `DetailPanel`; `collapsed` state.
- `src/patterns/command-bus/CommandBusPatternDiagram.module.css` — add `diagramRow` and `diagramPane` rules.

---

### Task 1: Thread `detailedExplanation` through `ExecutionContext`

**Files:**
- Modify: `src/patterns/command-bus/ExecutionContext.ts`
- Modify: `src/patterns/command-bus/ExecutionContext.test.ts`
- Modify: `src/patterns/command-bus/CommandBusClient.ts`
- Modify: `src/patterns/command-bus/CommandBus.ts`
- Modify: `src/patterns/command-bus/ChangeShapeHandler.ts`
- Modify: `src/patterns/command-bus/ChangeColorHandler.ts`

The existing `explain()` is `(nodeId, text, isLast)`. We are inserting `detailedExplanation: ReactNode` as the third parameter so the new signature is `(nodeId, text, detailedExplanation, isLast)`. All existing call sites and tests must adopt the new shape. At this stage all detailed values are `null`; real JSX content is filled in Task 2.

- [ ] **Step 1: Update the failing tests in `ExecutionContext.test.ts`**

Replace the file contents with:

```ts
import {describe, expect, it, vi} from 'vitest';
import {ExecutionContext} from './ExecutionContext.ts';

describe('ExecutionContext', () => {
    it('starts in an idle state', () => {
        const context = new ExecutionContext();

        expect(context.getState()).toEqual({pausedNodeId: null});
    });

    it('explain pauses on the given node with the given text, detailed explanation and returns a pending promise', async () => {
        const context = new ExecutionContext();

        const detailed = 'detailed body';
        const promise = context.explain('client', 'dispatch the command', detailed, false);

        expect(context.getState()).toEqual({
            pausedNodeId: 'client',
            text: 'dispatch the command',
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
            text: 'handle the command',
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

    it('notifies subscribers on explain and on resume', () => {
        const context = new ExecutionContext();
        const listener = vi.fn();
        context.subscribe(listener);

        context.explain('client', 'first', null, false);
        context.resume();

        expect(listener).toHaveBeenCalledTimes(2);
    });

    it('stops notifying after unsubscribe', () => {
        const context = new ExecutionContext();
        const listener = vi.fn();
        const unsubscribe = context.subscribe(listener);

        unsubscribe();
        context.explain('client', 'first', null, false);

        expect(listener).not.toHaveBeenCalled();
    });

    it('throws when explain is called while already paused', () => {
        const context = new ExecutionContext();
        context.explain('client', 'first', null, false);

        expect(() => context.explain('bus', 'second', null, false))
            .toThrow('ExecutionContext is already paused');
    });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `just test-file src/patterns/command-bus/ExecutionContext.test.ts`
Expected: type errors / failures because `explain()` does not yet accept a fourth argument and state does not include `detailedExplanation`.

- [ ] **Step 3: Update `ExecutionContext.ts`**

Replace the file contents with:

```ts
import type {ReactNode} from 'react';

export type ExecutionState =
    | { pausedNodeId: null }
    | { pausedNodeId: string; text: string; detailedExplanation: ReactNode; isLast: boolean };

export class ExecutionContext {
    private state: ExecutionState = {pausedNodeId: null};
    private readonly listeners = new Set<() => void>();
    private pendingResolve: (() => void) | null = null;

    public explain(
        nodeId: string,
        text: string,
        detailedExplanation: ReactNode,
        isLast: boolean,
    ): Promise<void> {
        if (this.state.pausedNodeId !== null) {
            throw new Error('ExecutionContext is already paused');
        }
        this.state = {pausedNodeId: nodeId, text, detailedExplanation, isLast};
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
```

- [ ] **Step 4: Update `CommandBusClient.ts` to pass `null` as `detailedExplanation`**

Replace the file contents with:

```ts
import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    public readonly nodeId = 'client';
    private readonly context: ExecutionContext;
    private readonly commandBus: CommandBus;

    constructor(context: ExecutionContext, commandBus: CommandBus) {
        this.commandBus = commandBus;
        this.context = context;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command.',
            null,
            false,
        );
        await this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    async onChangeColor() {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeColor command.',
            null,
            false,
        );
        await this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
```

- [ ] **Step 5: Update `CommandBus.ts` to pass `null` as `detailedExplanation`**

Replace the file contents with:

```ts
import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBus {
    public readonly nodeId = 'commandBus';
    private readonly context: ExecutionContext;
    private readonly handlers = new Set<CommandHandler<object>>

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    register(handler: CommandHandler<object>) {
        this.handlers.add(handler)
    }

    async dispatch(command: Command) {
        await this.context.explain(
            this.nodeId,
            'The Command Bus routes the command to the corresponding Command Handler.',
            null,
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }
}
```

- [ ] **Step 6: Update `ChangeShapeHandler.ts` to pass `null` as `detailedExplanation`**

Replace the file contents with:

```ts
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {
    public readonly nodeId = 'changeShapeHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    public async handle(command: ChangeShape): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handle the command.',
            null,
            true,
        );
        console.log(command)
    }
}
```

- [ ] **Step 7: Update `ChangeColorHandler.ts` to pass `null` as `detailedExplanation`**

Replace the file contents with:

```ts
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeColorHandler implements CommandHandler<ChangeColor> {
    public readonly nodeId = 'changeColorHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    public async handle(command: ChangeColor): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handle the command.',
            null,
            true,
        );
        console.log(command)
    }
}
```

- [ ] **Step 8: Run the full check**

Run: `just check`
Expected: typecheck passes, lint passes, all 19+ tests pass (the acceptance test in `CommandBusPattern.acceptance.test.ts` does not call `explain()` directly so it should still pass unchanged).

- [ ] **Step 9: Commit**

```bash
git add src/patterns/command-bus/ExecutionContext.ts \
        src/patterns/command-bus/ExecutionContext.test.ts \
        src/patterns/command-bus/CommandBusClient.ts \
        src/patterns/command-bus/CommandBus.ts \
        src/patterns/command-bus/ChangeShapeHandler.ts \
        src/patterns/command-bus/ChangeColorHandler.ts
git commit -m "feat(command-bus): thread detailedExplanation through ExecutionContext"
```

---

### Task 2: Fill in JSX detailed explanations at each `explain()` call site

**Files:**
- Modify: `src/patterns/command-bus/CommandBusClient.ts`
- Modify: `src/patterns/command-bus/CommandBus.ts`
- Modify: `src/patterns/command-bus/ChangeShapeHandler.ts`
- Modify: `src/patterns/command-bus/ChangeColorHandler.ts`

Replace each `null` from Task 1 with concrete JSX. Each domain file becomes a `.tsx` so JSX is allowed. We rename the files in this task.

- [ ] **Step 1: Rename the four files to `.tsx`**

Run:

```bash
git mv src/patterns/command-bus/CommandBusClient.ts src/patterns/command-bus/CommandBusClient.tsx
git mv src/patterns/command-bus/CommandBus.ts src/patterns/command-bus/CommandBus.tsx
git mv src/patterns/command-bus/ChangeShapeHandler.ts src/patterns/command-bus/ChangeShapeHandler.tsx
git mv src/patterns/command-bus/ChangeColorHandler.ts src/patterns/command-bus/ChangeColorHandler.tsx
```

- [ ] **Step 2: Replace `CommandBusClient.tsx` contents**

```tsx
import {CommandBus} from "./CommandBus.tsx";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    public readonly nodeId = 'client';
    private readonly context: ExecutionContext;
    private readonly commandBus: CommandBus;

    constructor(context: ExecutionContext, commandBus: CommandBus) {
        this.commandBus = commandBus;
        this.context = context;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command.',
            <>
                <p>
                    The client builds a <code>ChangeShape</code> command carrying the
                    target item id and the new shape, then hands it to the Command Bus.
                </p>
                <p>
                    The client never knows which handler will run. It only knows how to
                    describe the intent as a command object.
                </p>
            </>,
            false,
        );
        await this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    async onChangeColor() {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeColor command.',
            <>
                <p>
                    The client builds a <code>ChangeColor</code> command carrying the
                    target item id and the new color, then hands it to the Command Bus.
                </p>
                <p>
                    Same shape as the shape-change path: produce a command, hand it off,
                    let the bus find the right handler.
                </p>
            </>,
            false,
        );
        await this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
```

- [ ] **Step 3: Replace `CommandBus.tsx` contents**

```tsx
import type {CommandHandler} from "./CommandHandler.ts";
import {Command} from "./Command.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBus {
    public readonly nodeId = 'commandBus';
    private readonly context: ExecutionContext;
    private readonly handlers = new Set<CommandHandler<object>>

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    register(handler: CommandHandler<object>) {
        this.handlers.add(handler)
    }

    async dispatch(command: Command) {
        await this.context.explain(
            this.nodeId,
            'The Command Bus routes the command to the corresponding Command Handler.',
            <>
                <p>
                    The bus walks its registered handlers and asks each one
                    <code> shouldHandle(command)</code>. The handler that answers
                    yes receives the command through <code>handle(command)</code>.
                </p>
                <p>
                    This indirection is the whole point of the pattern: producers
                    and consumers stay decoupled. Either side can change without
                    touching the other.
                </p>
            </>,
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(command)) {
                await handler.handle(command)
            }
        }
    }
}
```

- [ ] **Step 4: Replace `ChangeShapeHandler.tsx` contents**

```tsx
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeShapeHandler implements CommandHandler<ChangeShape> {
    public readonly nodeId = 'changeShapeHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeShape): boolean {
        return command instanceof ChangeShape
    }

    public async handle(command: ChangeShape): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handle the command.',
            <>
                <p>
                    The handler executes the command — the place where the side
                    effect actually happens.
                </p>
                <p>
                    In production code this is where you would update an
                    aggregate, persist state, or call out to another service.
                    Here we just log the command to the console.
                </p>
            </>,
            true,
        );
        console.log(command)
    }
}
```

- [ ] **Step 5: Replace `ChangeColorHandler.tsx` contents**

```tsx
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class ChangeColorHandler implements CommandHandler<ChangeColor> {
    public readonly nodeId = 'changeColorHandler';
    private readonly context: ExecutionContext;

    constructor(context: ExecutionContext) {
        this.context = context;
    }

    public shouldHandle(command: ChangeColor): boolean {
        return command instanceof ChangeColor
    }

    public async handle(command: ChangeColor): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The Command Handler handle the command.',
            <>
                <p>
                    The handler executes the command — the place where the side
                    effect actually happens.
                </p>
                <p>
                    Same shape as the shape handler: receive the command, apply
                    the effect (here a console log), and finish.
                </p>
            </>,
            true,
        );
        console.log(command)
    }
}
```

- [ ] **Step 6: Run the full check**

Run: `just check`
Expected: typecheck passes, lint passes, all tests pass. (Vitest resolves the `.tsx` files via the existing TS config; no Vitest config change is needed.)

- [ ] **Step 7: Commit**

```bash
git add src/patterns/command-bus/CommandBusClient.tsx \
        src/patterns/command-bus/CommandBus.tsx \
        src/patterns/command-bus/ChangeShapeHandler.tsx \
        src/patterns/command-bus/ChangeColorHandler.tsx
git commit -m "feat(command-bus): author detailed step explanations as JSX"
```

---

### Task 3: `CommandBusIntro` — static idle content

**Files:**
- Create: `src/patterns/command-bus/CommandBusIntro.tsx`
- Create: `src/patterns/command-bus/CommandBusIntro.module.css`

The intro is rendered by the panel when nothing is paused. It explains what the Command Bus pattern is in two short paragraphs and tells the user what to do next.

- [ ] **Step 1: Create `CommandBusIntro.module.css`**

```css
.intro {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.heading {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--cyan);
}

.body {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: var(--text);
}

.hint {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--text-dim);
}
```

- [ ] **Step 2: Create `CommandBusIntro.tsx`**

```tsx
import styles from './CommandBusIntro.module.css';

export function CommandBusIntro() {
    return (
        <div className={styles.intro}>
            <h2 className={styles.heading}>About the Command Bus</h2>
            <p className={styles.body}>
                A <strong>Command</strong> is an object that describes an intent to
                change state. A <strong>Command Bus</strong> receives commands from
                producers and routes them to the one handler that knows how to
                execute each kind.
            </p>
            <p className={styles.body}>
                Producers stay decoupled from consumers: the client only knows how
                to build commands, the handlers only know how to execute them, and
                the bus owns the wiring in between.
            </p>
            <p className={styles.hint}>
                Click a button on the diagram to step through a dispatch.
            </p>
        </div>
    );
}
```

- [ ] **Step 3: Run the full check**

Run: `just check`
Expected: typecheck passes, lint passes, all tests pass. (`CommandBusIntro` is not yet imported anywhere.)

- [ ] **Step 4: Commit**

```bash
git add src/patterns/command-bus/CommandBusIntro.tsx \
        src/patterns/command-bus/CommandBusIntro.module.css
git commit -m "feat(command-bus): add static intro block for detail panel"
```

---

### Task 4: `DetailPanel` — store subscriber + collapse chrome

**Files:**
- Create: `src/patterns/command-bus/DetailPanel.tsx`
- Create: `src/patterns/command-bus/DetailPanel.module.css`

The panel reads `pausedNodeId` and (when present) `detailedExplanation` from `ExecutionContext` via `useSyncExternalStore`. It renders the intro when idle and the detailed JSX when paused. Collapse is a parent-controlled prop pair so `CommandBusPatternDiagram` owns the UI state.

- [ ] **Step 1: Create `DetailPanel.module.css`**

```css
.panel {
    flex-shrink: 0;
    width: 360px;
    height: 100%;
    background: var(--bg-surface);
    border-left: 1px solid var(--border);
    display: flex;
    flex-direction: row;
    transition: width 200ms ease;
    overflow: hidden;
}

.panelCollapsed {
    width: 28px;
}

.toggle {
    flex-shrink: 0;
    width: 28px;
    height: 100%;
    background: transparent;
    border: none;
    border-right: 1px solid var(--border-dim);
    color: var(--cyan);
    font-family: var(--font-mono);
    font-size: 14px;
    cursor: pointer;
    transition: background 150ms ease;
}

.toggle:hover {
    background: var(--cyan-ghost);
}

.content {
    flex: 1;
    padding: 16px 18px;
    overflow-y: auto;
    color: var(--text);
    font-size: 13px;
    line-height: 1.55;
}

.contentHidden {
    display: none;
}

.content :global(p) {
    margin: 0 0 12px 0;
}

.content :global(p:last-child) {
    margin-bottom: 0;
}

.content :global(code) {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--cyan-dim);
    background: var(--cyan-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}

.content :global(strong) {
    color: var(--white-dim);
    font-weight: 600;
}
```

- [ ] **Step 2: Create `DetailPanel.tsx`**

```tsx
import {useSyncExternalStore} from 'react';
import styles from './DetailPanel.module.css';
import {ExecutionContext} from './ExecutionContext.ts';
import {CommandBusIntro} from './CommandBusIntro.tsx';

type DetailPanelProps = {
    context: ExecutionContext;
    collapsed: boolean;
    onToggle: () => void;
};

export function DetailPanel({context, collapsed, onToggle}: DetailPanelProps) {
    const state = useSyncExternalStore(context.subscribe, context.getState);

    const panelClassName = collapsed
        ? `${styles.panel} ${styles.panelCollapsed}`
        : styles.panel;
    const contentClassName = collapsed
        ? `${styles.content} ${styles.contentHidden}`
        : styles.content;

    return (
        <aside className={panelClassName} aria-label="Step details">
            <button
                type="button"
                className={styles.toggle}
                onClick={onToggle}
                aria-label={collapsed ? 'Expand details panel' : 'Collapse details panel'}
            >
                {collapsed ? '▸' : '◂'}
            </button>
            <div className={contentClassName}>
                {state.pausedNodeId === null
                    ? <CommandBusIntro />
                    : state.detailedExplanation}
            </div>
        </aside>
    );
}
```

- [ ] **Step 3: Run the full check**

Run: `just check`
Expected: typecheck passes, lint passes, all tests pass. (`DetailPanel` is not yet imported anywhere.)

- [ ] **Step 4: Commit**

```bash
git add src/patterns/command-bus/DetailPanel.tsx \
        src/patterns/command-bus/DetailPanel.module.css
git commit -m "feat(command-bus): add DetailPanel component with collapse toggle"
```

---

### Task 5: Wire the panel into `CommandBusPatternDiagram`

**Files:**
- Modify: `src/patterns/command-bus/CommandBusPatternDiagram.tsx`
- Modify: `src/patterns/command-bus/CommandBusPatternDiagram.module.css`

The current `diagramContainer` becomes the row that holds the diagram pane and the panel. The diagram pane keeps the existing background-grid and `ReactFlow`. Local `collapsed` state lives in the inner component.

- [ ] **Step 1: Update `CommandBusPatternDiagram.module.css`**

Replace the file contents with:

```css
.diagramRow {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
}

.diagramPane {
    flex: 1;
    height: 100%;
    background-color: var(--bg-base);
    background-image: radial-gradient(
            circle,
            rgba(var(--cyan-rgb), 0.25) 0.5px,
            transparent 0.5px
    );
    background-size: 24px 24px;
    overflow: hidden;
}

.diagramPane :global(.react-flow__handle) {
    background: transparent;
    border: none;
}

.diagram {
    opacity: 1;
    transition: opacity 150ms ease;
}

.diagramHidden {
    opacity: 0;
}
```

- [ ] **Step 2: Update `CommandBusPatternDiagram.tsx`**

Replace the file contents with:

```tsx
import {useMemo, useState, useSyncExternalStore} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './CommandBusPatternDiagram.module.css';
import {ChangeShapeHandler} from './ChangeShapeHandler.tsx';
import {ChangeColorHandler} from './ChangeColorHandler.tsx';
import {CommandBus} from './CommandBus.tsx';
import {CommandBusClient} from './CommandBusClient.tsx';
import {ExecutionContext} from './ExecutionContext.ts';
import {ExplainTooltip} from './ExplainTooltip.tsx';
import {DetailPanel} from './DetailPanel.tsx';
import {CommandBusClientNode, type CommandBusClientNodeData} from './CommandBusClientNode.tsx';
import {CommandBusNode, type CommandBusNodeData} from './CommandBusNode.tsx';
import {ChangeShapeHandlerNode, type ChangeShapeHandlerNodeData} from './ChangeShapeHandlerNode.tsx';
import {ChangeColorHandlerNode, type ChangeColorHandlerNodeData} from './ChangeColorHandlerNode.tsx';
import {useElkLayout} from '../../components/useElkLayout.ts';
import {useAnimatedEdge, type DiagramEdge} from '../../components/DiagramEdge.ts';

const nodeTypes = {
  commandBusClient: CommandBusClientNode,
  commandBus: CommandBusNode,
  changeShapeHandler: ChangeShapeHandlerNode,
  changeColorHandler: ChangeColorHandlerNode,
};

type DiagramNodeData =
  | CommandBusClientNodeData
  | CommandBusNodeData
  | ChangeShapeHandlerNodeData
  | ChangeColorHandlerNodeData;

function CommandBusPatternDiagramInner() {
  const {context, initialNodes, initialEdges} = useMemo(() => {
    const context = new ExecutionContext();
    const changeShape = new ChangeShapeHandler(context);
    const changeColor = new ChangeColorHandler(context);
    const commandBus = new CommandBus(context);
    commandBus.register(changeShape);
    commandBus.register(changeColor);
    const client = new CommandBusClient(context, commandBus);

    const initialNodes: Node<DiagramNodeData>[] = [
      {
        id: client.nodeId,
        type: 'commandBusClient',
        position: {x: 0, y: 0},
        data: {client},
      },
      {
        id: commandBus.nodeId,
        type: 'commandBus',
        position: {x: 0, y: 0},
        data: {commandBus},
      },
      {
        id: changeShape.nodeId,
        type: 'changeShapeHandler',
        position: {x: 0, y: 0},
        data: {handler: changeShape},
      },
      {
        id: changeColor.nodeId,
        type: 'changeColorHandler',
        position: {x: 0, y: 0},
        data: {handler: changeColor},
      },
    ];

    const initialEdges: Edge<DiagramEdge>[] = [
      {
        id: 'client-to-commandBus',
        source: 'client',
        target: 'commandBus',
        data: {color: 'cyan'},
      },
      {
        id: 'commandBus-to-changeShapeHandler',
        source: 'commandBus',
        target: 'changeShapeHandler',
        data: {color: 'violet'},
      },
      {
        id: 'commandBus-to-changeColorHandler',
        source: 'commandBus',
        target: 'changeColorHandler',
        data: {color: 'violet'},
      },
    ];

    return {context, initialNodes, initialEdges};
  }, []);

  const {nodes, edges, onNodesChange, onEdgesChange, laidOut} = useElkLayout(initialNodes, initialEdges);
  const {pausedNodeId} = useSyncExternalStore(context.subscribe, context.getState);
  const animatedEdges = useAnimatedEdge(edges as Edge<DiagramEdge>[], pausedNodeId);

  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => setCollapsed(value => !value);

  return (
    <div className={styles.diagramRow}>
      <div className={styles.diagramPane}>
        <ReactFlow
          nodes={nodes}
          edges={animatedEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={{selectable: false}}
          fitView
          zoomOnScroll
          nodesDraggable={false}
          proOptions={{hideAttribution: true}}
          className={laidOut ? styles.diagram : `${styles.diagram} ${styles.diagramHidden}`}
        >
          <ExplainTooltip context={context} />
        </ReactFlow>
      </div>
      <DetailPanel context={context} collapsed={collapsed} onToggle={toggleCollapsed} />
    </div>
  );
}

export function CommandBusPatternDiagram() {
  return (
    <ReactFlowProvider>
      <CommandBusPatternDiagramInner />
    </ReactFlowProvider>
  );
}
```

- [ ] **Step 3: Run the full check**

Run: `just check`
Expected: typecheck passes, lint passes, all 19+ tests pass.

- [ ] **Step 4: Manually verify in the browser**

Run: `just dev`

Then in a browser, open the command-bus page and confirm:
1. On load, the right panel is visible (~360px wide) and shows the "About the Command Bus" intro.
2. Click **Change shape**. The floating tooltip appears above the client node and the panel swaps to the client's detailed JSX (two paragraphs).
3. Click **Next**. The tooltip moves to the bus node; the panel swaps to the bus's detailed JSX.
4. Click **Next** again. The tooltip moves to the shape handler; the panel swaps to the handler's detailed JSX.
5. Click **End**. The tooltip disappears and the panel returns to the intro.
6. Repeat steps 2–5 with **Change color**; confirm the color-flavored detailed JSX appears for the client and color handler.
7. Click the chevron (◂) on the panel's left edge. The panel collapses to a thin strip (~28px). The chevron flips to ▸.
8. Click the chevron again. The panel re-expands and the content is unchanged.
9. Confirm the diagram pane still uses the dotted-grid background and `fitView` still works after collapse/expand.

Stop `just dev` when done.

- [ ] **Step 5: Commit**

```bash
git add src/patterns/command-bus/CommandBusPatternDiagram.tsx \
        src/patterns/command-bus/CommandBusPatternDiagram.module.css
git commit -m "feat(command-bus): render DetailPanel alongside the diagram"
```

---

## Self-review notes

**Spec coverage:**
- Side panel always-visible, user-collapsible → Tasks 4 + 5.
- JSX-authored detailed content → Task 2.
- `ExecutionContext.explain()` carries `detailedExplanation: ReactNode` → Task 1.
- Static intro when idle → Task 3, rendered in Task 4.
- Panel lives inside `CommandBusPatternDiagram` (not in shared `Layout`) → Task 5.
- Tooltip + Next button unchanged → no task; `ExplainTooltip.tsx` is not modified.
- Tests for `ExecutionContext` extended → Task 1.
- Acceptance test does not call `explain()` directly → no signature changes needed there.

**Type consistency:**
- `ExecutionState`'s paused variant fields (`pausedNodeId`, `text`, `detailedExplanation`, `isLast`) are identical in `ExecutionContext.ts`, in `ExecutionContext.test.ts` `toEqual` shapes, in the spec, and in `DetailPanel.tsx`'s read.
- `DetailPanel` prop names (`context`, `collapsed`, `onToggle`) match the call site in `CommandBusPatternDiagram`.
- All `explain()` calls use the same parameter order `(nodeId, text, detailedExplanation, isLast)` everywhere they appear in this plan.

**Placeholder scan:** no TBDs, no "TODO", no "similar to Task N", every code step shows full code.
