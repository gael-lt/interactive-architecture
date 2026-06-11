# Transaction Script Pattern — Design Document

## 1. Overview

The **Transaction Script** pattern (P of EAA, Fowler) organises business logic as a series of procedural scripts, each handling a single use case (transaction) from start to finish. Unlike the existing Bus patterns, there is **no intermediary routing layer**: the Client calls the Controllers directly, and each Controller orchestrates its own transaction end-to-end — talking to the Database, validating, and returning a result.

**What the learner should see:** a direct request edge from Client to each Controller, a persistence edge from each Controller to the Database, and the DB state rendered as an always-visible table beside the cylinder.

---

## 2. Architecture

### 2.1 Data Model

```typescript
interface ItemEntity {
  id: ItemId;
  shape: Shape;
  color: Color;
}
```

- `ItemId` — string alias, existing `src/patterns/ItemId.ts`
- `Shape` — `'square' | 'triangle' | 'circle' | 'hexagon'`, existing `src/patterns/Shape.ts`
- `Color` — `'cyan' | 'violet' | 'orange' | 'green' | 'blue' | 'yellow'`, existing `src/patterns/Color.ts`

### 2.2 Components

All extend `ArchitectureComponent` and call `explain()` for the stepper.

| Component | Role |
|-----------|------|
| `TransactionScriptClient` | UI node with 3 selectors (ItemId, Shape, Color) + 2 action buttons |
| `UpdateItemController` | Script: validates inputs, calls `db.updateItem()`, returns void |
| `ReadItemController` | Script: calls `db.getItem()`, returns `ItemEntity \| undefined` |
| `Database` | Stores `ItemEntity[]` in memory; `save()`, `getItem()`, `updateItem()` |

### 2.3 Component Interactions

```
Update flow:
  Client ──updateItem(id,shape,color)──> UpdateItemController
  UpdateItemController ──save(item)──> Database
  Database updates internal state
  (no return value needed)

Read flow:
  Client ──getItem(id)──> ReadItemController
  ReadItemController ──getItem(id)──> Database
  Database returns ItemEntity
  ReadItemController returns ItemEntity to Client
```

### 2.4 Diagram Topology

React Flow edges (all `return: false` — simple arrows, no return edges):
- `Client → UpdateItemController`
- `Client → ReadItemController`
- `UpdateItemController → Database`
- `ReadItemController → Database`

### 2.5 Step Sequences

**Update Shape & Color**
1. Client: user selects item + shape + color, clicks "Update" → `explain()` pause
2. `client.updateItem(id, shape, color)` → `UpdateItemController`
3. Controller: `explain()` pause (script start)
4. `controller.updateItem(id, shape, color)` → validation step (optional `explain()`)
5. `db.save(itemEntity)` → Database
6. Database: `explain()` pause, updates state, table re-renders
7. Returns to Controller → Controller returns → Client shows confirmation

**Get Item**
1. Client: user selects item, clicks "Get Item" → `explain()` pause
2. `client.getItem(id)` → `ReadItemController`
3. Controller: `explain()` pause (script start)
4. `db.getItem(id)` → Database
5. Database: `explain()` pause, returns ItemEntity
6. Controller returns ItemEntity → Client displays result

---

## 3. Components

### 3.1 New Files (all in `/src/patterns/transaction-script/`)

| File | Purpose |
|------|---------|
| `Database.tsx` | DB class with `save`, `getItem`, `updateItem`; holds `ItemEntity[]` state |
| `DatabaseNode.tsx` + `.module.css` | React Flow node: vertical cylinder SVG + always-visible state table to the right |
| `UpdateItemController.tsx` | Encapsulates the update use case; calls DB, validates, explains steps |
| `UpdateItemControllerNode.tsx` + `.module.css` | React Flow node: bordered box with controller name |
| `ReadItemController.tsx` | Encapsulates the read use case; queries DB, returns result |
| `ReadItemControllerNode.tsx` + `.module.css` | React Flow node: bordered box with controller name |
| `TransactionScriptClient.tsx` | Client class: exposes `updateItem()` and `getItem()`; stores current result |
| `TransactionScriptClientNode.tsx` + `.module.css` | React Flow node: bordered box with 3 selectors + 2 buttons + result display |
| `TransactionScriptPatternDiagram.tsx` | Wireframe: nodeTypes, createPattern, PatternConfig |
| `TransactionScriptPatternIntro.tsx` | Intro panel text explaining the Transaction Script pattern |
| `TransactionScriptPattern.acceptance.test.ts` | Acceptance tests |

### 3.2 Modified Files

| File | Change |
|------|--------|
| `src/App.tsx` | Add route `/transaction-script` → `TransactionScriptPage` |
| `src/pages/TransactionScriptPage.tsx` | New page component, wraps `TransactionScriptPatternDiagram` |
| `src/patterns/PatternComponentsColors.module.css` | Add `--transactionClient`, `--controller`, `--database` color variables |
| `src/patterns/Explanation.module.css` | Add `.transactionClient`, `.controller`, `.database` class rules |
| `src/patterns/PatternIntro.module.css` | Add intro CSS classes if needed |
| `src/components/Layout.tsx` | Add `Transaction Script` to `PATTERNS` sidebar array |

---

## 4. Data Flow Details

### 4.1 Database

The Database stores `ItemEntity[]` in a private field, exposed for read-only UI rendering:

- `save(item: ItemEntity): void` — inserts or replaces by `id`. Calls `explain()`.
- `getItem(id: ItemId): ItemEntity \| undefined` — finds by id. Calls `explain()`.
- `updateItem(id: ItemId, shape: Shape, color: Color): void` — convenience: builds `ItemEntity`, calls `save()`.
- `items: ItemEntity[]` — public getter for the UI table (read-only snapshot).

### 4.2 Controllers

**UpdateItemController**
- `updateItem(id: ItemId, shape: Shape, color: Color): Promise<void>`
- Calls `db.updateItem(id, shape, color)` after a validation step.
- Validates: `shape` and `color` are non-empty (always true here, but the pause illustrates the concept).

**ReadItemController**
- `getItem(id: ItemId): Promise<ItemEntity \| undefined>`
- Calls `db.getItem(id)` and returns the result.

### 4.3 Client

- `updateItem(id, shape, color)` → calls `updateController.updateItem()`, stores nothing (fire-and-forget for UI).
- `getItem(id)` → calls `readController.getItem()`, stores result in local state for display.
- Internal state: `selectedItemId`, `selectedShape`, `selectedColor`, `lastResult: ItemEntity | undefined`.
- Result display: renders `lastResult` as shape + color badge after a `getItem` call.
- Gets confirmation message after `updateItem`: "Updated ✓".

### 4.4 Seeding

The diagram script (`createPattern`) seeds the Database:
```typescript
const db = new Database(context);
const initialItems = [
  { id: 'item-1', shape: 'square', color: 'cyan' },
  { id: 'item-2', shape: 'triangle', color: 'violet' },
  { id: 'item-3', shape: 'circle', color: 'orange' },
];
for (const item of initialItems) {
  db.save(item);
}
```

The Database constructor starts with an empty array; all seeding is done by the diagram script calling `save()`.

---

## 5. UI Details

### 5.1 Database Node

A vertical cylinder (hand-crafted SVG, same technique as `QueryBusNode`) with a table rendered to its right:

```
      ╭───╮    ┌─────────────────┐
     ╱     ╲   │ ID     │ Shape │ Color │
    │  DB   │──│ item-1 │  ■    │ cyan  │
    │       │  │ item-2 │  ▲    │ violet│
     ╲     ╱   │ item-3 │  ●    │ orange│
      ╰───╯    └─────────────────┘
```

- The cylinder uses `--database-color` for its stroke and fill.
- The table borders use `--database-color` at reduced opacity.
- Table cells are small, monospace text. Shapes rendered as small geometric characters (■, ▲, ●, ⬡) alongside the text name.
- Table updates immediately on `save()` via React re-render. The node receives the `Database` component instance as `data.model` (same mechanism as existing patterns), so it can read `data.model.items` for rendering.
- The table is always visible — not a tooltip or conditional panel.

### 5.2 Client Node

```
┌──────────────────────────────┐
│ Transaction Script Client     │
│                               │
│  Item:  [item-1 ▼]            │
│  Shape: [square ▼]            │
│  Color: [cyan ▼]              │
│                               │
│  [Update Shape & Color]       │
│  [Get Item]                   │
│                               │
│  Result: square / cyan         │
│  ─────────────────            │
│  ✓ Updated                    │
└───────────────────────────────┘
```

- Selectors are `<select>` dropdowns.
- Result area shows the shape + color from `getItem`.
- Confirmation area shows after a successful `updateItem`.
- Uses `--transactionClient-color`.

### 5.3 Controller Nodes

Simple bordered `<div>` nodes, same style as existing handler nodes:
- `UpdateItemControllerNode`: label "Update Item Controller"
- `ReadItemControllerNode`: label "Read Item Controller"
- Both use `--controller-color`.

### 5.4 Color Variables

| Variable | Value | Usage |
|----------|-------|-------|
| `--transactionClient-color` | `var(--green)` | Client node border, labels, buttons |
| `--controller-color` | `var(--violet)` | Controller node borders, labels |
| `--database-color` | `var(--orange)` | DB cylinder stroke, table borders |

All get `-rgb` and `-ghost` variants for explanation backgrounds.

---

## 6. Error Handling

- **Not found**: If `db.getItem()` returns `undefined`, the Client displays "Not found" in the result area.
- **No exceptions from DB**: DB never throws; return `undefined` for missing items.
- **Validation in Controller**: `UpdateItemController` will show an explain step even though validation always passes in this demo. The pause illustrates the *concept* that scripts can include validation logic.

---

## 7. Testing

### 7.1 Test File: `TransactionScriptPattern.acceptance.test.ts`

Mirrors existing acceptance tests using `autoResumingContext()`.

**Test 1:** Get Item — verify read flow
1. Create pattern with auto-resuming context
2. Call `client.getItem('item-1')`
3. Verify `ReadItemController` was invoked
4. Verify returned result matches `{ id: 'item-1', shape: 'square', color: 'cyan' }`

**Test 2:** Update Item — verify write flow
1. Create pattern with auto-resuming context
2. Call `client.updateItem('item-1', 'circle', 'green')`
3. Verify `UpdateItemController` was invoked
4. Verify DB now contains `item-1` with `shape: 'circle'`, `color: 'green'`

**Test 3:** DB Seeding — verify `save()` seeding works
1. Create pattern
2. Check `db.getItem('item-2')` returns the seeded entity

### 7.2 Spies

Use `jest.spyOn` on controller methods to verify they were called.

---

## 8. Design Decisions FAQ

### Why no "Reset" button?
The pattern focuses on the core read/update flows. Reset would add noise without teaching the pattern.

### Why is the DB table embedded in the DB node?
Conceptually the table *is* the database's state display. A separate node would create visual noise and layout complexity for no gain.

### Why two separate controllers?
Each controller is its own Transaction Script — one per use case (update vs read). This is the essence of the pattern: each use case gets its own script, even when they talk to the same DB.

### Why seeded via `save()`?
The Database starts empty. The diagram script seeds it by calling `save()`, exactly as a real application would: initial data is inserted via the public API, not constructor parameters. This keeps the DB interface clean and consistent.
