# Query Bus Pattern — Two Queries Rework Design Document

## Overview

Rework the existing Query Bus pattern demonstration from one query (`GetItemQuery` returning `shape` + `color`) to two independent queries (`GetItemColor` and `GetItemShape`). This makes the routing behavior visually explicit: the bus has two registered handlers, and clicking a button routes to the correct one.

## Architecture

### Core Types (unchanged)

- **`Query`** — empty base class (kept as-is)
- **`QueryHandler<Q extends Query, R>`** — interface with `shouldHandle` + `handle` (kept as-is)

### Domain Queries & Handlers (replaced)

Remove `GetItemQuery.ts` and `GetItemHandler.tsx`. Add:

- **`GetItemColorQuery(id: ItemId)`** — concrete query, asks for a color
  - Returns `Color` (`'cyan'` for demo purposes)
- **`GetItemShapeQuery(id: ItemId)`** — concrete query, asks for a shape
  - Returns `Shape` (`'circle'` for demo purposes)

- **`GetItemColorHandler`** — implements `QueryHandler<GetItemColorQuery, Color>`
  - `shouldHandle` matches `instanceof GetItemColorQuery`
  - `handle` returns `'cyan'`
  - Tooltip: "The GetItemColorHandler handles the GetItemColorQuery and returns the color."

- **`GetItemShapeHandler`** — implements `QueryHandler<GetItemShapeQuery, Shape>`
  - `shouldHandle` matches `instanceof GetItemShapeQuery`
  - `handle` returns `'circle'`
  - Tooltip: "The GetItemShapeHandler handles the GetItemShapeQuery and returns the shape."

Remove `ItemResult.ts`; each result is now a primitive type already defined (`Color`, `Shape`).

### Bus & Client (reworked)

- **`QueryBus`** — unchanged in structure; still registers handlers and dispatches. Now holds two registered handlers instead of one.
- **`QueryBusClient`** — gains two methods:
  - `onGetItemColor()` — builds `GetItemColorQuery('item-1')`, dispatches, stores color result
  - `onGetItemShape()` — builds `GetItemShapeQuery('item-1')`, dispatches, stores shape result
  - Each method uses its own `explain()` step with distinct tooltip text

### Return Flow in the Diagram

The V-shaped topology stays the same, but now the diagram shows **two handler nodes** (side by side to the right of the bus).

Edges:
1. `client → bus` (dispatch, shared)
2. `bus → GetItemColorHandler` (route)
3. `bus → GetItemShapeHandler` (route)
4. `GetItemColorHandler → bus` (return)
5. `GetItemShapeHandler → bus` (return)

When the user clicks a button, the animation highlights the forward edge to the matching handler and the return edge back to the bus.

### Client Result Display (reworked)

`QueryBusClientNode` keeps two result areas (or one shared area that renders whichever result arrived last). Two buttons: **"Get color"** (cyan accent) and **"Get shape"** (green accent). The result box shows the returned primitive value (e.g. `cyan` or `circle`) as a text badge.

## Components

### New Files

| File | Purpose |
|------|---------|
| `GetItemColorQuery.ts` | Query carrying `id: ItemId`, returns `Color` |
| `GetItemShapeQuery.ts` | Query carrying `id: ItemId`, returns `Shape` |
| `GetItemColorHandler.tsx` | Handler returning `'cyan'` |
| `GetItemShapeHandler.tsx` | Handler returning `'circle'` |
| `GetItemColorHandlerNode.tsx` + `.module.css` | React Flow node for color handler |
| `GetItemShapeHandlerNode.tsx` + `.module.css` | React Flow node for shape handler |

### Modified Files

| File | Change |
|------|--------|
| `QueryBusClient.tsx` | Two dispatch methods, two result fields |
| `QueryBusClientNode.tsx` + `.module.css` | Two buttons, updated result display |
| `QueryBusPatternDiagram.tsx` | Two handler nodes + four edges (two forward, two return) |
| `QueryBusPatternIntro.tsx` | Updated intro text referencing two queries |
| `QueryBusPattern.acceptance.test.ts` | Two test suites: one per query/handler pair |

### Removed Files

| File | Reason |
|------|--------|
| `GetItemQuery.ts` | Replaced by two specific queries |
| `GetItemHandler.tsx` | Replaced by two specific handlers |
| `GetItemHandlerNode.tsx` + `.module.css` | Replaced by two specific nodes |
| `ItemResult.ts` | Each handler now returns a primitive (`Color` or `Shape`) |

## Data Flow

```
User clicks "Get color"
  ↓ (step 1: client explain)
  QueryBusClient.onGetItemColor()
    → builds GetItemColorQuery('item-1')
    → explain() pauses stepper
    → resume
    → await queryBus.dispatch(query)
    ↓ (step 2: bus explain)
    QueryBus.dispatch(query)
      → explain() pauses stepper
      → iterate handlers
      → GetItemColorHandler.shouldHandle returns true
      → await GetItemColorHandler.handle(query)
        ↓ (step 3: handler explain)
        GetItemColorHandler.handle()
          → explain() pauses stepper
          → returns 'cyan'
          ← resume
      ← result bubbles back through dispatch()
      ← resume
    ← QueryBusClient receives 'cyan'
    ← stores color in state
  ← QueryBusClientNode re-renders, displays "color: cyan"

(User can independently click "Get shape" with parallel flow to GetItemShapeHandler)
```

## Error Handling

- Same as existing: `dispatch()` throws if no handler matches (impossible in demo) or multiple handlers match (also impossible since `instanceof` is exclusive).
- No new error scenarios introduced.

## Testing

`QueryBusPattern.acceptance.test.ts` mirrors the existing structure with two test suites:

1. **GetItemColorQuery:** Dispatch query, assert `GetItemColorHandler.handle()` is invoked, assert result equals `'cyan'`.
2. **GetItemShapeQuery:** Dispatch query, assert `GetItemShapeHandler.handle()` is invoked, assert result equals `'circle'`.

Both use `autoResumingContext()` and a `HandlerSpy` wrapper.

## CSS Variables

No new colors. Reuses existing variables:

| Variable | Usage |
|----------|-------|
| `--queryBus-color` | Bus node |
| `--query-color` | Query name highlights |
| `--queryHandler-color` | Handler node borders |
| `--client-color` | Client node |

---
