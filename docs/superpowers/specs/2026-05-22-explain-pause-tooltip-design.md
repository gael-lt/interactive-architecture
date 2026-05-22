# `explain()` — pause-and-tooltip for stepping through execution

## Context

`CLAUDE.md` describes Interactive Architecture as an SPA where the user clicks **Next** to step through a real TypeScript implementation one observable method call at a time, with a synced diagram. The supporting machinery (`ExecutionContext`, `Player`, `runStep`) is referenced in the project conventions but does not yet exist.

This spec covers the first slice of that machinery: an `explain()` call that pauses a method mid-execution and shows a text tooltip with a **Next** button next to the calling node. It targets `CommandBusClient.onChangeShape()` only; the same primitive will later be applied to other methods and other patterns.

## Goals

- Pause `CommandBusClient.onChangeShape()` before it dispatches, show a tooltip above the `client` node with explanatory text and a Next button.
- Resume execution when Next is clicked.
- Keep `CommandBusClient` looking like ordinary TypeScript — no React imports, no setState plumbing.
- Lay foundations the rest of the pattern (handlers, command bus, future patterns) can reuse without redesign.

## Non-goals

- Wiring `explain()` into `onChangeColor`, `CommandBus.dispatch`, or the handlers.
- A `Player` UI or `runStep` orchestration layer.
- Rich tooltip content (markdown, code snippets, animations). Plain text only.
- Double-pause queuing or any flow control beyond a single in-flight pause.

## Design

### Components

**`ExecutionContext`** *(new — `src/patterns/command-bus/ExecutionContext.ts`)*

A plain TypeScript class. One instance per node-aware class instance; constructed with the `nodeId` it represents.

```ts
type ExecutionState =
  | { pausedNodeId: null }
  | { pausedNodeId: string; text: string };

class ExecutionContext {
  constructor(nodeId: string);

  explain(text: string): Promise<void>;   // sets state, notifies, returns pending Promise
  resume(): void;                          // resolves the Promise, clears state, notifies

  getState(): ExecutionState;              // snapshot for useSyncExternalStore
  subscribe(listener: () => void): () => void;  // returns unsubscribe
}
```

- `explain()` while already paused throws — calling it twice without a `resume()` between is a programming error in the demo code.
- The pending Promise's resolver is held privately; `resume()` calls it and discards it.
- Subscribers are stored in a `Set<() => void>`; `subscribe()` returns the unsubscribe closure so React can clean up on unmount.

**`ExplainTooltip`** *(new — `src/patterns/command-bus/ExplainTooltip.tsx` + `.module.css`)*

Pure UI. Props: `{ text: string; onNext: () => void }`. Renders a dashed-cyan box positioned above its parent (`position: absolute; bottom: calc(100% + 8px);` so it floats over upstream content without resizing the node), with the text and a Next button styled like the existing terminal buttons. Includes a small downward arrow connecting the tooltip to the node.

**`CommandBusClient`** *(modified)*

```ts
constructor(commandBus: CommandBus, context: ExecutionContext);

async onChangeShape(): Promise<void> {
  await this.context.explain('The client dispatches a ChangeShape command.');
  this.commandBus.dispatch(new ChangeShape('item-1', 'circle'));
}

onChangeColor() { /* unchanged */ }
```

**`CommandBusClientNode`** *(modified)*

```ts
const state = useSyncExternalStore(
  data.context.subscribe,
  data.context.getState,
);
// ...inside the node JSX, alongside <Handle>:
{state.pausedNodeId === 'client' && (
  <ExplainTooltip text={state.text} onNext={() => data.context.resume()} />
)}
```

Node data type extended: `{ client: CommandBusClient; context: ExecutionContext }`.

**`CommandBusPatternDiagram`** *(modified)*

```ts
const clientContext = new ExecutionContext('client');
const client = new CommandBusClient(commandBus, clientContext);
// node data for 'client': { client, context: clientContext }
```

Only the client node gets a context for now. Other nodes can be added in later increments without touching this slice.

### Data flow

1. User clicks **Change shape** → `client.onChangeShape()` (fire-and-forget; the button handler does not await).
2. `onChangeShape` hits `await this.context.explain('…')`.
3. `explain` stores `{pausedNodeId: 'client', text}`, stores its `resolve`, calls `notify()`, returns the Promise.
4. The subscribed `CommandBusClientNode` re-renders; `state.pausedNodeId === 'client'` so `<ExplainTooltip>` appears above the node.
5. User clicks **Next** → `context.resume()` calls the stored `resolve()`, clears state, calls `notify()`. Tooltip unmounts.
6. `await` returns; `commandBus.dispatch(...)` runs synchronously to completion.

### Testing

- **`ExecutionContext.test.ts`** (unit):
  - Initial state is `{pausedNodeId: null}`.
  - `explain()` returns a pending Promise and sets state to `{pausedNodeId, text}`.
  - Subscribers are notified on `explain()` and on `resume()`.
  - `resume()` resolves the Promise and resets state.
  - Calling `explain()` while already paused throws.
  - `subscribe()`'s returned unsubscribe stops further notifications.

- **`CommandBusPattern.acceptance.test.ts`** (existing, updated):
  - `onChangeShape` is now `async`, so calls must `await`.
  - A small `FakeContext` (or a real `ExecutionContext` whose `resume()` is called immediately) keeps the test focused on command-bus dispatch behavior, not pausing.

- **Manual verification** (recorded in the PR description):
  - `just dev`, click **Change shape**, confirm the tooltip appears above the client node with the expected text, click **Next**, confirm it disappears and the console log fires from the handler.

## Open trade-offs noted, not blocking

- **Tooltip overflow.** With the current diagram, the client node has empty space above it, so a tooltip placed above won't overlap anything. If future layouts crowd the top, the tooltip's positioning may need a `left:` offset or arrow direction switch — solvable when it happens, not now.
- **`onChangeColor` divergence.** This change leaves `onChangeColor` synchronous and `onChangeShape` async. That's fine for one commit; the asymmetry resolves when the next slice adds `explain` to the other methods.
