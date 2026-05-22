# `explain()` — pause-and-tooltip for stepping through execution

## Context

`CLAUDE.md` describes Interactive Architecture as an SPA where the user clicks **Next** to step through a real TypeScript implementation one observable method call at a time, with a synced diagram. The supporting machinery (`ExecutionContext`, `Player`, `runStep`) is referenced in the project conventions but does not yet exist.

This spec covers the first slice of that machinery: an `explain()` call that pauses a method mid-execution and shows a text tooltip with a **Next** button next to the calling node. It targets `CommandBusClient.onChangeShape()` only; the same primitive will later be applied to other methods and other patterns.

## Goals

- Pause `CommandBusClient.onChangeShape()` before it dispatches, show a tooltip above the `client` node with explanatory text and a Next button.
- Resume execution when Next is clicked.
- Render the tooltip as a single global `<div>` at the diagram level that animates between node positions when the paused node changes — not as part of any node component or a React Flow node type.
- Keep `CommandBusClient` looking like ordinary TypeScript — no React imports, no setState plumbing.
- Lay foundations the rest of the pattern (handlers, command bus, future patterns) can reuse without redesign.

## Non-goals

- Wiring `explain()` into `onChangeColor`, `CommandBus.dispatch`, or the handlers.
- A `Player` UI or `runStep` orchestration layer.
- Rich tooltip content (markdown, code snippets). Plain text only.
- Double-pause queuing or any flow control beyond a single in-flight pause.

## Design

### Components

**`ExecutionContext`** *(new — `src/patterns/command-bus/ExecutionContext.ts`)*

A plain TypeScript class. **One shared instance per diagram.** All domain classes in the diagram dispatch through it; the single global tooltip subscribes to it.

```ts
type ExecutionState =
  | { pausedNodeId: null }
  | { pausedNodeId: string; text: string };

class ExecutionContext {
  explain(nodeId: string, text: string): Promise<void>; // sets state, notifies, returns pending Promise
  resume(): void;                                        // resolves the Promise, clears state, notifies

  getState(): ExecutionState;                            // snapshot for useSyncExternalStore
  subscribe(listener: () => void): () => void;           // returns unsubscribe
}
```

- `explain()` while already paused throws — calling it twice without a `resume()` between is a programming error in the demo code.
- The pending Promise's resolver is held privately; `resume()` calls it and discards it.
- Subscribers are stored in a `Set<() => void>`; `subscribe()` returns the unsubscribe closure so React can clean up on unmount.

**`ExplainTooltip`** *(new — `src/patterns/command-bus/ExplainTooltip.tsx` + `.module.css`)*

A single instance rendered as a child of `<ReactFlow>` (sibling to the nodes), not as a React Flow node and not inside any node component.

- Subscribes to `ExecutionContext` via `useSyncExternalStore` to read `{pausedNodeId, text}`.
- Subscribes to React Flow's viewport via `useStore(s => s.transform)` to read `[panX, panY, zoom]`.
- Looks up the paused node via `useReactFlow().getNode(pausedNodeId)` to get its flow-space position and measured size.
- Renders absolutely positioned inside the React Flow viewport. CSS `transform: translate3d(screenX, screenY, 0)` places it above the node, horizontally centered, with an 8px gap and a small downward arrow. `transition: transform 300ms ease` animates between positions.
- When `pausedNodeId === null`, the tooltip is unmounted (returns `null`).
- Contains the text and a **Next** button styled like the existing terminal buttons; clicking it calls `context.resume()`.

Screen position is computed as:
```
screenX = panX + (nodeX + nodeWidth / 2) * zoom - tooltipWidth / 2
screenY = panY + nodeY * zoom - tooltipHeight - 8
```

**`CommandBusClient`** *(modified)*

```ts
constructor(commandBus: CommandBus, context: ExecutionContext, nodeId: string);

async onChangeShape(): Promise<void> {
  await this.context.explain(this.nodeId, 'The client dispatches a ChangeShape command.');
  this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
}

onChangeColor() { /* unchanged */ }
```

`nodeId` is stored on the instance so methods don't have to know diagram IDs. Public API of the class is unchanged from a consumer's perspective except for `onChangeShape` becoming async.

**`CommandBusClientNode`** *(unchanged)*

No subscription, no tooltip rendering. Reverts to / stays at the current form — the tooltip is global, not per-node.

**`CommandBusPatternDiagram`** *(modified)*

```ts
const context = new ExecutionContext();
const client = new CommandBusClient(commandBus, context, 'client');
// ...inside the JSX:
<ReactFlow ...>
  <ExplainTooltip context={context} />
</ReactFlow>
```

One context, one tooltip. Other domain classes (`CommandBus`, handlers) will be constructed with the same `context` + their own `nodeId` in later increments — not in this slice.

### Data flow

1. User clicks **Change shape** → `client.onChangeShape()` (fire-and-forget; the button handler does not await).
2. `onChangeShape` hits `await this.context.explain(this.nodeId, '…')`.
3. `explain` stores `{pausedNodeId: 'client', text}` and its `resolve`, calls `notify()`, returns the Promise.
4. `<ExplainTooltip>` re-renders; reads node 'client' from React Flow, computes screen position, slides into place via CSS transition.
5. User clicks **Next** → `context.resume()` resolves the Promise, clears state, notifies.
6. `<ExplainTooltip>` re-renders with `pausedNodeId: null` → fades / unmounts.
7. `await` returns; `commandBus.dispatch(...)` runs synchronously to completion.

When `explain()` is later added to multiple nodes in sequence, the same tooltip will animate between their positions: the only thing that changes between steps is `state.pausedNodeId`, which updates the CSS `translate` target, and the `transition` does the rest.

### Testing

- **`ExecutionContext.test.ts`** (unit):
  - Initial state is `{pausedNodeId: null}`.
  - `explain(nodeId, text)` returns a pending Promise and sets state to `{pausedNodeId, text}`.
  - Subscribers are notified on `explain()` and on `resume()`.
  - `resume()` resolves the Promise and resets state.
  - Calling `explain()` while already paused throws.
  - `subscribe()`'s returned unsubscribe stops further notifications.

- **`CommandBusPattern.acceptance.test.ts`** (existing, updated):
  - `onChangeShape` is now `async`, so calls must `await`.
  - Test constructs a real `ExecutionContext` and calls `context.resume()` immediately so the existing handler-called assertions still work without changing their intent.

- **Manual verification** (recorded in the PR description):
  - `just dev`, click **Change shape**, confirm the tooltip appears above the client node with the expected text, click **Next**, confirm it disappears and the console log fires from the handler.

## Open trade-offs noted, not blocking

- **Animation visibility in this slice.** Only the `client` node calls `explain()` in this PR, so the animation between nodes won't be observable yet. The transition is still wired so it's free when the next slice adds explains to the bus and handlers.
- **Tooltip size for centering.** Computing `screenX` to center the tooltip requires its measured width. Simplest reliable option: `transform: translate(...) translateX(-50%)` so CSS handles the centering, and the `screenX` calculation only needs the node's center x. The implementation plan will pick the exact approach.
- **`onChangeColor` divergence.** This change leaves `onChangeColor` synchronous and `onChangeShape` async. That's fine for one commit; the asymmetry resolves when the next slice adds `explain` to the other methods.
