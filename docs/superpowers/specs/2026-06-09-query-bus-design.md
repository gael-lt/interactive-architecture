# Query Bus Pattern — Design Document

## Overview

Implement the Query Bus pattern as an interactive diagram in the architecture explorer, following the existing Event Bus and Command Bus implementations. The Query Bus is the read-side complement to the Command Bus: it decouples query producers from query consumers while returning data (as opposed to events/commands which fire-and-forget).

Key distinguishing feature: **typed return flow**. The Query Bus routes a query to exactly one handler, which returns a `Promise<result>`. The diagram makes this return journey visible via a result edge (handler → bus) and distinguishes the pattern from the other two bus types at a glance.

---

## Architecture

### Core Types

- **`Query`** — empty base class (mirrors `Event`, `Command`)
- **`QueryHandler<Q extends Query, R>`** — interface with:
  - `shouldHandle(query: Q): boolean`
  - `handle(query: Q): Promise<R>`
  
  Differs from `CommandHandler` and `EventHandler` only in the return type: `Promise<R>` instead of `Promise<void>`.

- **`ItemResult = { shape: Shape; color: Color }`** — the concrete return value for the demo query.

### Domain Queries & Handlers

A single query is sufficient to demonstrate the pattern. Two queries would only add noise without teaching anything new.

- **`GetItemQuery(id: ItemId)`** — single concrete query extending `Query`
- **`GetItemHandler`** — implements `QueryHandler<GetItemQuery, ItemResult>`
  - `shouldHandle` matches `instanceof GetItemQuery`
  - `handle` returns a hardcoded `ItemResult` (`{ shape: 'circle', color: 'cyan' }`); no external dependency needed for the demo

### Bus & Client

- **`QueryBus`** — mirrors `CommandBus`
  - `register(handler)` stores handlers in a `Set`
  - `dispatch(query)` iterates handlers, calls `shouldHandle`, routes to exactly one match
  - Returns the result of the matched handler's `handle()` call
  - Uses `explain()` at the bus step for the stepper
  - Tooltip: "The Query Bus routes the GetItemQuery to the corresponding Query Handler."

- **`QueryBusClient`** — mirrors `CommandBusClient`/`EventBusClient`
  - Builds `GetItemQuery('item-1')` and dispatches it via `queryBus.dispatch()`
  - Receives and stores the result (`await queryBus.dispatch(query)`)
  - Uses `explain()` at the client step
  - Tooltip: "The client dispatches a GetItemQuery."

### Return Flow in the Diagram

The React Flow wired edges represent information flow:

1. `client → bus` (dispatch edge)
2. `bus → handler` (route edge)
3. `handler → bus` (return edge — new, visualizes the response coming back)

The `handler → bus` edge is animated when the handler node is the paused step, making the return journey visible to the learner. No `bus → client` edge is added; it would overlap with the existing `client → bus` and create visual noise. The V-shaped topology (client→bus, handler→bus) is sufficient to show request and response paths diverging and converging at the bus.

### Client Result Display

`QueryBusClientNode` adds a small result panel below the action button. It keeps the returned `ItemResult` in local React state (set after the async `dispatch` completes) and renders it as a small shape + color badge. This gives immediate feedback that the query returned data.

---

## Components

### New Files

All files in `/src/patterns/query-bus/`:

| File | Purpose |
|------|---------|
| `Query.ts` | Empty base class |
| `QueryHandler.ts` | Interface with typed return |
| `QueryBus.tsx` | Bus class (register, dispatch, explain) |
| `QueryBusClient.tsx` | Client class (build query, dispatch) |
| `QueryBusClientNode.tsx` + `.module.css` | React Flow client node with result display |
| `QueryBusNode.tsx` + `.module.css` | React Flow bus node (cylinder SVG, orange accent) |
| `GetItemQuery.ts` | Concrete query carrying `id: ItemId` |
| `GetItemHandler.tsx` | Concrete handler returning `ItemResult` |
| `GetItemHandlerNode.tsx` + `.module.css` | React Flow handler node (uses `--queryHandler-color`) |
| `QueryBusPatternDiagram.tsx` | Wireframe: nodeTypes, createPattern, PatternConfig |
| `QueryBusPatternIntro.tsx` | Intro panel explaining the pattern |
| `QueryBusPattern.acceptance.test.ts` | Acceptance tests |

### Modified Files

| File | Change |
|------|--------|
| `src/pages/QueryBusPage.tsx` | Import `QueryBusPatternDiagram` instead of non-existent `PatternDiagram` |
| `src/patterns/PatternComponentsColors.module.css` | Add `--queryBus`, `--query`, `--queryHandler` color variables |
| `src/patterns/Explanation.module.css` | Add `.queryBus`, `.query`, `.queryHandler` class rules |

---

## Data Flow

```
User clicks "Get Item" in client node
  ↓ (step 1: client explain)
QueryBusClient.onGetItem()
  → builds GetItemQuery('item-1')
  → explain() pauses stepper
  → resume
  → await queryBus.dispatch(query)
  ↓ (step 2: bus explain)
QueryBus.dispatch(query)
  → explain() pauses stepper
  → iterate handlers
  → find GetItemHandler (shouldHandle returns true)
  → await handler.handle(query)
    ↓ (step 3: handler explain)
    GetItemHandler.handle(query)
    → explain() pauses stepper
    → returns { shape: 'circle', color: 'cyan' }
    ← resume
  ← result bubbles back through dispatch() return
  ← resume
← QueryBusClient receives result
← stores result in state
← QueryBusClientNode re-renders, displays result
```

---

## Error Handling

- If `dispatch()` finds **zero** matching handlers, throw — same behavior as Command Bus.
- If `dispatch()` finds **multiple** matching handlers, throw — same behavior as Command Bus (exactly one handler per query).
- No special error handling in the demo; the existing `ExecutionContext` machinery already throws when the stepper is in an invalid state.

---

## Testing

`QueryBusPattern.acceptance.test.ts` mirrors `CommandBusPattern.acceptance.test.ts`:

1. **Test 1:** Dispatch `GetItemQuery` — verify `GetItemHandler.handle()` is invoked.
2. **Test 2:** Verify the return value — dispatch `GetItemQuery` and assert the returned `ItemResult` matches `{ shape: 'circle', color: 'cyan' }`.

Uses `autoResumingContext()` and a `HandlerSpy<GetItemQuery>` wrapper (same pattern as existing tests).

---

## CSS Variables

Colors follow the existing orange accent for `/query-bus` (already in `Layout.tsx`):

| Variable | Value | Usage |
|----------|-------|-------|
| `--queryBus-color` | `var(--orange)` | Bus node border, labels |
| `--query-color` | `var(--blue)` | Query name highlights in explanations |
| `--queryHandler-color` | `var(--orange)` | Handler node borders |

All three also get `-rgb` and `-ghost` variants for explanation backgrounds.
