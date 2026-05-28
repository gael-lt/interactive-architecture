# Side detail panel for richer step explanations

## Context

Today, when a step pauses via `ExecutionContext.explain()`, the only explanatory surface is `ExplainTooltip` — a floating chip anchored to the paused node, holding a single line of plain text and a **Next** button. That is enough for terse hints but cannot carry a richer explanation (paragraphs, lists, inline code) without crowding the diagram.

This spec adds a side panel on the right of the diagram that mirrors the current step with a longer, formatted explanation. The short tooltip stays exactly as it is.

Scope is the `command-bus` page only. `event-bus` and `query-bus` are placeholders today; they will get their own panels when those patterns are actually built.

## Goals

- Show a long-form explanation for each `explain()` call alongside the short tooltip text, synced to the same step events.
- Author detailed content as JSX (React nodes) — type-safe, no HTML strings or markdown library.
- Always-visible panel with a user toggle to collapse it to a thin strip.
- When idle (no step paused), show a static "About the Command Bus" intro block.
- Keep `ExecutionContext` as the single source of truth for both the tooltip and the panel.

## Non-goals

- Wiring the panel into `event-bus` or `query-bus` pages.
- Persisting the collapsed state across reloads.
- Markdown or HTML-string authoring paths.
- Per-step deep-linking, anchor scrolling, or copy-link affordances inside the panel content.
- Moving the **Next** button into the panel. The tooltip keeps Next.

## Design

### Layout

The diagram and panel sit side-by-side inside `CommandBusPatternDiagram`. The sidebar and header are untouched.

```
┌────┬─────────────────────────────────────────────┐
│ S  │ COMMAND BUS                                 │
│ I  ├──────────────────────────────────┬──────────┤
│ D  │                                  │  ◂       │  ← collapse toggle
│ E  │                                  │ ─────────│
│ B  │   <ReactFlow diagram />          │ Detail   │
│ A  │                                  │ panel    │
│ R  │                                  │ content  │
└────┴──────────────────────────────────┴──────────┘
```

- Expanded panel width: **360px**.
- Collapsed panel width: **28px** (just the toggle strip).
- Transition: `width 200ms ease`.

### Components

**`ExecutionContext`** *(modified — `src/patterns/command-bus/ExecutionContext.ts`)*

`explain()` gains a `detailedExplanation: ReactNode` parameter. State carries it through.

```ts
type ExecutionState =
  | { pausedNodeId: null }
  | { pausedNodeId: string; text: string; detailedExplanation: ReactNode; isLast: boolean };

class ExecutionContext {
  explain(
    nodeId: string,
    text: string,
    detailedExplanation: ReactNode,
    isLast: boolean,
  ): Promise<void>;
  // resume(), getState(), subscribe() unchanged
}
```

Subscribers (`ExplainTooltip`, the new `DetailPanel`) read the fields they care about. `resume()` clears `detailedExplanation` along with everything else by resetting to `{ pausedNodeId: null }`.

**`DetailPanel`** *(new — `src/patterns/command-bus/DetailPanel.tsx` + `.module.css`)*

A thin store subscriber rendered as a sibling of `<ReactFlow>` inside `CommandBusPatternDiagram`.

```ts
type DetailPanelProps = {
  context: ExecutionContext;
  collapsed: boolean;
  onToggle: () => void;
};
```

Behaviour:
- Subscribes to `ExecutionContext` via `useSyncExternalStore`.
- If `pausedNodeId === null` → renders `<CommandBusIntro/>`.
- Otherwise → renders `state.detailedExplanation`.
- Always renders the edge-mounted toggle button; its icon flips between `◂` (expanded) and `▸` (collapsed).
- When `collapsed` is true, the content area is hidden (CSS) and the outer width shrinks to 28px via the transition above.

The panel does not unmount its content when collapsed — it stays in the DOM so reopening is instant. Content area is vertically scrollable when the explanation overflows.

**`CommandBusIntro`** *(new — `src/patterns/command-bus/CommandBusIntro.tsx`)*

Static JSX block: a heading, one or two short paragraphs describing the Command Bus pattern, and a hint to click one of the demo buttons. No props, no state. Used as the panel's idle content.

**Domain classes (`CommandBusClient`, `CommandBus`, `ChangeShapeHandler`, `ChangeColorHandler`)** *(modified)*

Each `context.explain(...)` call gains a JSX detailed-explanation argument written inline next to the short text. Example:

```ts
await this.context.explain(
  this.nodeId,
  'The client dispatches a ChangeShape command.',
  <>
    <p>The client builds a <code>ChangeShape</code> command…</p>
    <p>It then hands the command to the bus…</p>
  </>,
  false,
);
```

Domain logic is otherwise unchanged.

**`CommandBusPatternDiagram`** *(modified)*

Wraps the diagram + panel in a flex row. Holds the `collapsed` state in `useState`. Passes `context`, `collapsed`, and `onToggle` to `DetailPanel`.

```tsx
const [collapsed, setCollapsed] = useState(false);

<div className={styles.diagramRow}>
  <div className={styles.diagramPane}>
    <ReactFlow ...>
      <ExplainTooltip context={context} />
    </ReactFlow>
  </div>
  <DetailPanel
    context={context}
    collapsed={collapsed}
    onToggle={() => setCollapsed(c => !c)}
  />
</div>
```

The existing `diagramContainer` class is split into `diagramRow` (flex row holding both panes) and `diagramPane` (flex-1 wrapper around `<ReactFlow>`).

### Data flow

1. A handler calls `context.explain(nodeId, text, <JSX/>, isLast)`.
2. `ExecutionContext` stores `{ pausedNodeId, text, detailedExplanation, isLast }` and notifies.
3. `ExplainTooltip` reads `text` + `isLast`, renders floating chip with Next.
4. `DetailPanel` reads `detailedExplanation` from the same state, renders it inside the panel.
5. User clicks **Next** in the tooltip → `context.resume()` → state goes to `{ pausedNodeId: null }`.
6. Tooltip unmounts; `DetailPanel` swaps back to `<CommandBusIntro/>`.
7. The next `explain()` call repeats the cycle.

Collapse toggling is local UI state inside `CommandBusPatternDiagram`; it does not touch `ExecutionContext`.

### Styling

- Background: `var(--bg-surface)`.
- Left border: 1px `var(--border)` to separate from the diagram.
- Headings in `var(--font-mono)`, body text in the default font stack.
- Panel content uses normal HTML semantics (`<h2>`, `<p>`, `<ul>`, `<code>`) styled in `DetailPanel.module.css` rather than relying on global selectors.
- Content area: `overflow-y: auto` for long explanations.
- Collapse toggle: thin button on the panel's left edge, full panel height, with a centered chevron.

### Testing

- **`ExecutionContext.test.ts`** (modified): assert `detailedExplanation` is exposed on state when `explain()` is called and that `resume()` clears it (covered by the existing reset-to-null assertion once the state shape is updated).
- **`CommandBusPattern.acceptance.test.ts`** (modified): update existing `explain()` call signatures or call-site assertions to the 4-arg form if currently asserted.
- No standalone `DetailPanel` test. It is a thin subscriber whose behaviour is observable end-to-end through the acceptance test driving a full run.
- **Manual verification**: `just dev`, open the command-bus page, confirm the intro block is visible on load, click **Change shape**, confirm the panel switches to the step's detailed explanation while the tooltip shows the short text and Next, step through to the end, confirm the panel returns to the intro. Toggle the collapse button and confirm width transition.

## Open trade-offs noted, not blocking

- **Content length and overflow.** First-pass detailed explanations will be short. If they grow long, scrolling inside the panel handles it; we may revisit with a sticky step title or a top-of-panel anchor reset on step change.
- **Sharing the panel across patterns.** Keeping it inside `CommandBusPatternDiagram` is the right call now since only this page has an `ExecutionContext`. When `event-bus` and `query-bus` get their own contexts, we will either duplicate the panel per pattern or extract a generic version — decided when the second consumer arrives, not now.
- **Collapsed state persistence.** Local `useState` is fine for now. If users complain about losing the choice on navigation, lift to `sessionStorage` later.
