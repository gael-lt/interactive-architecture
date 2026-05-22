# `explain()` Pause-Tooltip — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an `explain()` call to `CommandBusClient.onChangeShape()` that pauses execution and shows a global, animated tooltip with a Next button above the calling node. This is the first slice of the `ExecutionContext`/stepping machinery referenced in CLAUDE.md.

**Architecture:** A single `ExecutionContext` per diagram owns pause state and a Promise resolver. Domain classes carry their own `nodeId` and call `context.explain(nodeId, text)` to pause. A single global `<ExplainTooltip>` rendered inside `<ReactFlow>` subscribes to the context via `useSyncExternalStore` and to React Flow's viewport via `useStore`, computes its position from the paused node's coordinates × zoom + pan, and animates between positions with CSS `transition: transform 300ms ease`.

**Tech Stack:** React 19, `@xyflow/react` 12, TypeScript, CSS Modules, Vitest. The project's vitest setup is pure-logic (no jsdom), so the React component is exercised manually and through the existing acceptance test that constructs the real classes.

**Spec:** `docs/superpowers/specs/2026-05-22-explain-pause-tooltip-design.md`

---

## File Map

**Create:**
- `src/patterns/command-bus/ExecutionContext.ts` — the pause-state class.
- `src/patterns/command-bus/ExecutionContext.test.ts` — unit tests for state, Promise, subscribers.
- `src/patterns/command-bus/ExplainTooltip.tsx` — global tooltip component, positioned over the paused node.
- `src/patterns/command-bus/ExplainTooltip.module.css` — tooltip styles, including arrow and transition.

**Modify:**
- `src/patterns/command-bus/CommandBusClient.ts` — constructor takes `(commandBus, context, nodeId)`; `onChangeShape` becomes async and awaits `explain()`.
- `src/patterns/command-bus/CommandBusPatternDiagram.tsx` — instantiate one `ExecutionContext`, pass into the client with its `nodeId`, render `<ExplainTooltip>` as a child of `<ReactFlow>`.
- `src/patterns/command-bus/CommandBusPattern.acceptance.test.ts` — update calls to match the new constructor signature and the now-async `onChangeShape`.

---

### Task 1: `ExecutionContext` — pause state, Promise, subscribers

**Files:**
- Create: `src/patterns/command-bus/ExecutionContext.ts`
- Test: `src/patterns/command-bus/ExecutionContext.test.ts`

- [ ] **Step 1: Write the failing tests**

Create `src/patterns/command-bus/ExecutionContext.test.ts`:

```ts
import {describe, expect, it, vi} from 'vitest';
import {ExecutionContext} from './ExecutionContext.ts';

describe('ExecutionContext', () => {
    it('starts in an idle state', () => {
        const context = new ExecutionContext();

        expect(context.getState()).toEqual({pausedNodeId: null});
    });

    it('explain pauses on the given node with the given text and returns a pending promise', async () => {
        const context = new ExecutionContext();

        const promise = context.explain('client', 'dispatch the command');

        expect(context.getState()).toEqual({
            pausedNodeId: 'client',
            text: 'dispatch the command',
        });

        let resolved = false;
        promise.then(() => { resolved = true; });
        await Promise.resolve();
        expect(resolved).toBe(false);
    });

    it('resume resolves the pending promise and clears the state', async () => {
        const context = new ExecutionContext();
        const promise = context.explain('client', 'dispatch the command');

        context.resume();

        await expect(promise).resolves.toBeUndefined();
        expect(context.getState()).toEqual({pausedNodeId: null});
    });

    it('notifies subscribers on explain and on resume', () => {
        const context = new ExecutionContext();
        const listener = vi.fn();
        context.subscribe(listener);

        context.explain('client', 'first');
        context.resume();

        expect(listener).toHaveBeenCalledTimes(2);
    });

    it('stops notifying after unsubscribe', () => {
        const context = new ExecutionContext();
        const listener = vi.fn();
        const unsubscribe = context.subscribe(listener);

        unsubscribe();
        context.explain('client', 'first');

        expect(listener).not.toHaveBeenCalled();
    });

    it('throws when explain is called while already paused', () => {
        const context = new ExecutionContext();
        context.explain('client', 'first');

        expect(() => context.explain('bus', 'second'))
            .toThrow('ExecutionContext is already paused');
    });
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `just test-file src/patterns/command-bus/ExecutionContext.test.ts`

Expected: all six tests fail with a module-not-found error pointing at `./ExecutionContext.ts`.

- [ ] **Step 3: Implement `ExecutionContext`**

Create `src/patterns/command-bus/ExecutionContext.ts`:

```ts
export type ExecutionState =
    | { pausedNodeId: null }
    | { pausedNodeId: string; text: string };

export class ExecutionContext {
    private state: ExecutionState = {pausedNodeId: null};
    private readonly listeners = new Set<() => void>();
    private pendingResolve: (() => void) | null = null;

    public explain(nodeId: string, text: string): Promise<void> {
        if (this.state.pausedNodeId !== null) {
            throw new Error('ExecutionContext is already paused');
        }
        this.state = {pausedNodeId: nodeId, text};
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

    public getState(): ExecutionState {
        return this.state;
    }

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

Note: `subscribe` is an arrow-property (bound `this`) so it can be passed directly to `useSyncExternalStore` without an extra wrapper.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `just test-file src/patterns/command-bus/ExecutionContext.test.ts`

Expected: all six tests pass.

- [ ] **Step 5: Run typecheck and the full suite**

Run: `just check`

Expected: typecheck, lint, and all tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/patterns/command-bus/ExecutionContext.ts src/patterns/command-bus/ExecutionContext.test.ts
git commit -m "feat(command-bus): add ExecutionContext for pause/resume state"
```

---

### Task 2: Wire `ExecutionContext` into `CommandBusClient`

**Files:**
- Modify: `src/patterns/command-bus/CommandBusClient.ts`
- Modify: `src/patterns/command-bus/CommandBusPattern.acceptance.test.ts`

- [ ] **Step 1: Update the acceptance test to match the new signature**

Replace the file `src/patterns/command-bus/CommandBusPattern.acceptance.test.ts` with:

```ts
import {describe, expect, it} from 'vitest';
import {Command} from "./Command.ts";
import type {CommandHandler} from "./CommandHandler.ts";
import {ChangeShapeHandler} from "./ChangeShapeHandler.ts";
import {ChangeColorHandler} from "./ChangeColorHandler.ts";
import {CommandBus} from "./CommandBus.ts";
import {CommandBusClient} from "./CommandBusClient.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

class HandlerSpy<CommandType extends Command> implements CommandHandler<CommandType> {
    private readonly handler
    private called = false

    public constructor(changeShapeHandler: CommandHandler<CommandType>) {
        this.handler = changeShapeHandler
    }

    public shouldHandle(command: CommandType): boolean {
        return this.handler.shouldHandle(command)
    }

    public handle(command: CommandType): void {
        this.called = true
        this.handler.handle(command)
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

describe('CommandBusPattern', () => {
    it('when the client change the shape, the change shape command handler is called', async () => {
        // given
        const changeShape = new HandlerSpy(new ChangeShapeHandler())
        const changeColor = new HandlerSpy(new ChangeColorHandler())

        const commandBus = new CommandBus()
        commandBus.register(changeShape)
        commandBus.register(changeColor)

        const client = new CommandBusClient(commandBus, autoResumingContext(), 'client')

        // when
        await client.onChangeShape()

        // then
        expect(changeShape.haveBeenCalled()).toBe(true);
        expect(changeColor.haveBeenCalled()).toBe(false);
    })

    it('when the client change the color, the change color command handler is called', () => {
        // given
        const changeShape = new HandlerSpy(new ChangeShapeHandler())
        const changeColor = new HandlerSpy(new ChangeColorHandler())

        const commandBus = new CommandBus()
        commandBus.register(changeShape)
        commandBus.register(changeColor)

        const client = new CommandBusClient(commandBus, autoResumingContext(), 'client')

        // when
        client.onChangeColor()

        // then
        expect(changeShape.haveBeenCalled()).toBe(false);
        expect(changeColor.haveBeenCalled()).toBe(true);
    })
})
```

Notes:
- The `autoResumingContext` helper auto-resumes any pause synchronously so the acceptance tests stay focused on dispatch behavior.
- The second test's title was a duplicate of the first in the existing file; this fixes it to describe the color scenario.
- The shape test is now async to match the new method signature; the color test stays sync because `onChangeColor` does not pause.

- [ ] **Step 2: Run the acceptance test and confirm the shape test fails**

Run: `just test-file src/patterns/command-bus/CommandBusPattern.acceptance.test.ts`

Expected: compile error or type error on `new CommandBusClient(commandBus, autoResumingContext(), 'client')` because the constructor still only accepts `(commandBus)`. The test runner reports the failure.

- [ ] **Step 3: Update `CommandBusClient`**

Replace `src/patterns/command-bus/CommandBusClient.ts` with:

```ts
import {CommandBus} from "./CommandBus.ts";
import {ChangeShape} from "./ChangeShape.ts";
import {ChangeColor} from "./ChangeColor.ts";
import {ExecutionContext} from "./ExecutionContext.ts";

export class CommandBusClient {
    private readonly commandBus: CommandBus;
    private readonly context: ExecutionContext;
    private readonly nodeId: string;

    constructor(commandBus: CommandBus, context: ExecutionContext, nodeId: string) {
        this.commandBus = commandBus;
        this.context = context;
        this.nodeId = nodeId;
    }

    async onChangeShape(): Promise<void> {
        await this.context.explain(
            this.nodeId,
            'The client dispatches a ChangeShape command. The bus will route it to the handler that accepts it.',
        );
        this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
    }

    onChangeColor() {
        this.commandBus.dispatch(new ChangeColor('item-1', 'cyan'));
    }
}
```

- [ ] **Step 4: Run the acceptance test and confirm it passes**

Run: `just test-file src/patterns/command-bus/CommandBusPattern.acceptance.test.ts`

Expected: both tests pass.

- [ ] **Step 5: Run the full check**

Run: `just check`

Expected: typecheck passes, lint passes, all tests pass. (`CommandBusPatternDiagram.tsx` will fail typecheck at this point because it still calls `new CommandBusClient(commandBus)` with the old signature — that is fixed in Task 4. If `just check` fails here on `CommandBusPatternDiagram.tsx`, that's expected; proceed to commit and address in Task 4.)

- [ ] **Step 6: Commit**

```bash
git add src/patterns/command-bus/CommandBusClient.ts src/patterns/command-bus/CommandBusPattern.acceptance.test.ts
git commit -m "feat(command-bus): pause onChangeShape via ExecutionContext.explain"
```

Note: if a pre-commit `just check` blocks the commit because of the diagram's stale call, stash the diagram fix into this commit by completing Task 3 and Task 4 first, then commit all four files together with the message above. Either ordering is fine; the smaller commit is preferred if hooks allow it.

---

### Task 3: `ExplainTooltip` component and styles

**Files:**
- Create: `src/patterns/command-bus/ExplainTooltip.tsx`
- Create: `src/patterns/command-bus/ExplainTooltip.module.css`

- [ ] **Step 1: Create the CSS module**

Create `src/patterns/command-bus/ExplainTooltip.module.css`:

```css
.tooltip {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: auto;
  min-width: 180px;
  max-width: 260px;
  padding: 10px 12px;
  border: 1px dashed var(--cyan);
  background: rgba(var(--cyan-rgb), 0.05);
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-base);
  letter-spacing: 0.5px;
  line-height: 1.5;
  transform: translate3d(0, 0, 0) translate(-50%, calc(-100% - 16px));
  transition: transform 300ms ease;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.arrow {
  position: absolute;
  left: 50%;
  bottom: -8px;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 8px solid var(--cyan);
  transform: translateX(-50%);
}

.button {
  align-self: flex-end;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--cyan);
  background: transparent;
  border: 1px solid var(--cyan);
  padding: 3px 10px;
  cursor: pointer;
  letter-spacing: 0.5px;
  transition: background 150ms ease;
}

.button:hover {
  background: rgba(var(--cyan-rgb), 0.12);
}
```

Notes:
- `transform: translate3d(0, 0, 0) translate(-50%, calc(-100% - 16px))` is the "rest" transform. At runtime, the component overrides the `translate3d(...)` part inline with the computed `(x, y)` while the static `translate(-50%, calc(-100% - 16px))` keeps the tooltip horizontally centered on `x` and placed above the node with a 16px gap.
- All tokens (`--cyan`, `--cyan-rgb`, `--font-mono`, `--text-base`) already exist in `src/styles/blueprint.css`.

- [ ] **Step 2: Create the component**

Create `src/patterns/command-bus/ExplainTooltip.tsx`:

```tsx
import {useSyncExternalStore} from 'react';
import {useReactFlow, useStore} from '@xyflow/react';
import styles from './ExplainTooltip.module.css';
import {ExecutionContext} from './ExecutionContext.ts';

type ExplainTooltipProps = {
    context: ExecutionContext;
};

export function ExplainTooltip({context}: ExplainTooltipProps) {
    const state = useSyncExternalStore(context.subscribe, context.getState);
    const reactFlow = useReactFlow();
    const transform = useStore(store => store.transform);

    if (state.pausedNodeId === null) {
        return null;
    }

    const node = reactFlow.getNode(state.pausedNodeId);
    if (node === undefined) {
        return null;
    }

    const width = node.measured?.width ?? node.width ?? 0;
    const [panX, panY, zoom] = transform;
    const screenX = panX + (node.position.x + width / 2) * zoom;
    const screenY = panY + node.position.y * zoom;

    return (
        <div
            className={styles.tooltip}
            style={{transform: `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, calc(-100% - 16px))`}}
        >
            <span>{state.text}</span>
            <button
                type="button"
                className={styles.button}
                onClick={() => context.resume()}
            >
                Next &rarr;
            </button>
            <span className={styles.arrow} aria-hidden="true" />
        </div>
    );
}
```

Notes:
- `useSyncExternalStore(context.subscribe, context.getState)` is the React 18+ way to consume an external mutable store; both methods are bound on the class so they can be passed by reference.
- `useStore(store => store.transform)` reads React Flow's viewport pan/zoom.
- The inline `transform` overrides only the `translate3d` portion; the CSS keeps `translate(-50%, calc(-100% - 16px))` for centering and the upward offset.
- The arrow is purely decorative; `aria-hidden` keeps it out of the a11y tree.

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: passes. (Lint will report `CommandBusPatternDiagram.tsx` is calling `CommandBusClient` with the wrong arity until Task 4 — that's expected.)

- [ ] **Step 4: Commit**

```bash
git add src/patterns/command-bus/ExplainTooltip.tsx src/patterns/command-bus/ExplainTooltip.module.css
git commit -m "feat(command-bus): add ExplainTooltip with viewport-aware positioning"
```

---

### Task 4: Wire `ExecutionContext` and `ExplainTooltip` into the diagram

**Files:**
- Modify: `src/patterns/command-bus/CommandBusPatternDiagram.tsx`

- [ ] **Step 1: Update the diagram**

Replace `src/patterns/command-bus/CommandBusPatternDiagram.tsx` with:

```tsx
import {type Edge, type Node, ReactFlow} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from './CommandBusPatternDiagram.module.css';
import {ChangeShapeHandler} from './ChangeShapeHandler.ts';
import {ChangeColorHandler} from './ChangeColorHandler.ts';
import {CommandBus} from './CommandBus.ts';
import {CommandBusClient} from './CommandBusClient.ts';
import {ExecutionContext} from './ExecutionContext.ts';
import {ExplainTooltip} from './ExplainTooltip.tsx';
import {CommandBusClientNode, type CommandBusClientNodeData} from './CommandBusClientNode.tsx';
import {CommandBusNode, type CommandBusNodeData} from './CommandBusNode.tsx';
import {ChangeShapeHandlerNode, type ChangeShapeHandlerNodeData} from './ChangeShapeHandlerNode.tsx';
import {ChangeColorHandlerNode, type ChangeColorHandlerNodeData} from './ChangeColorHandlerNode.tsx';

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

export function CommandBusPatternDiagram() {

  const context = new ExecutionContext();

  const changeShape = new ChangeShapeHandler();
  const changeColor = new ChangeColorHandler();

  const commandBus = new CommandBus();
  commandBus.register(changeShape);
  commandBus.register(changeColor);

  const client = new CommandBusClient(commandBus, context, 'client');

  const nodes: Node<DiagramNodeData>[] = [
    {
      id: 'client',
      type: 'commandBusClient',
      position: {x: 0, y: 80},
      data: {client},
    },
    {
      id: 'commandBus',
      type: 'commandBus',
      position: {x: 260, y: 90},
      data: {commandBus},
    },
    {
      id: 'changeShapeHandler',
      type: 'changeShapeHandler',
      position: {x: 540, y: 20},
      data: {handler: changeShape},
    },
    {
      id: 'changeColorHandler',
      type: 'changeColorHandler',
      position: {x: 540, y: 160},
      data: {handler: changeColor},
    },
  ];

  const edges: Edge[] = [
    {
      id: 'client-to-commandBus',
      source: 'client',
      target: 'commandBus',
    },
    {
      id: 'commandBus-to-changeShapeHandler',
      source: 'commandBus',
      target: 'changeShapeHandler',
    },
    {
      id: 'commandBus-to-changeColorHandler',
      source: 'commandBus',
      target: 'changeColorHandler',
    },
  ];

  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        defaultNodes={nodes}
        defaultEdges={edges}
        nodeTypes={nodeTypes}
        fitView
        panOnDrag
        zoomOnScroll
        proOptions={{hideAttribution: true}}
      >
        <ExplainTooltip context={context} />
      </ReactFlow>
    </div>
  );
}
```

Notes:
- `<ExplainTooltip>` must be a **child of `<ReactFlow>`**, not a sibling. React Flow only provides its store (used by `useStore` and `useReactFlow`) to descendants.
- The `CommandBusClientNode` is **not** modified — its `data` still has just `{client}`, since the tooltip is global, not per-node.

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: passes with no errors.

- [ ] **Step 3: Run the full check**

Run: `just check`

Expected: typecheck, lint, and all tests pass.

- [ ] **Step 4: Manual verification in the browser**

Run: `just dev`

Open the dev URL, navigate to the command-bus page. Then:

1. Click **Change shape** on the client node.
2. Verify a dashed-cyan tooltip appears above the client node with the explanation text and a `Next →` button. The downward arrow points to the node.
3. Open the browser dev tools console.
4. Click **Next**. Verify the tooltip disappears and a `ChangeShape` log appears in the console (from `ChangeShapeHandler.handle`).
5. Click **Change color**. Verify no tooltip appears (this method does not pause yet) and a `ChangeColor` log fires immediately.
6. Click **Change shape** again, then drag/pan the diagram while the tooltip is visible. Verify the tooltip stays anchored to the client node (i.e., follows the viewport transform).
7. Click **Next** to clear the pause before leaving.

If any step fails, stop and report; do not commit.

- [ ] **Step 5: Commit**

```bash
git add src/patterns/command-bus/CommandBusPatternDiagram.tsx
git commit -m "feat(command-bus): wire ExecutionContext and ExplainTooltip into diagram"
```

---

## Done criteria

- `ExecutionContext` has unit tests covering state, Promise resolution, subscriber notification, unsubscribe, and the double-pause guard.
- `CommandBusClient.onChangeShape()` is async and pauses via `explain()` before dispatching.
- Clicking **Change shape** in the running app shows a tooltip above the client node; clicking **Next** dismisses it and execution proceeds.
- The tooltip follows the React Flow viewport (pan/zoom).
- `just check` is green.
