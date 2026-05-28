# Automatic diagram layout

## Goal

Replace the hardcoded `position: {x, y}` values in `CommandBusPatternDiagram.tsx` with positions computed automatically by ELK.js. Package the integration as a reusable hook so future pattern diagrams can opt in without rewriting the plumbing.

## Scope

**In scope:**
- New shared hook `useElkLayout` in `src/components/`.
- Refactor of `CommandBusPatternDiagram.tsx` to use the hook.
- Tests for the layout helper.

**Out of scope:**
- `PatternDiagram.tsx` (demo component used by `EventBusPage` and `QueryBusPage`). It keeps its hardcoded positions; it will adopt the hook later when its real diagrams are built.
- Configurable layout direction. Left-to-right is hardcoded for now (matches the existing visual).
- Re-layout on dynamic node/edge changes. The current diagram is static after mount.

## Constraints

- Stack: React 19, `@xyflow/react` 12, Vite. Node sizes vary per node type; some have fixed pixel dimensions (CommandBus is 200×80), others have `min-width` and grow with content.
- Style guide (from `CLAUDE.md`): functional, pure-where-possible, small focused units, no abbreviations, dependencies injected rather than constructed inside.
- Today only the command bus diagram is real; the other pattern pages render a demo. Build the shared helper now but only wire it to the command bus diagram.

## Decisions

| Choice | Decision | Rationale |
|---|---|---|
| Layout engine | ELK.js (`elkjs`) | More powerful layered/tree algorithms than dagre; user choice. |
| Algorithm | `elk.algorithm: layered`, `elk.direction: RIGHT` | Matches the current left-to-right reading flow (client → bus → handlers). |
| Direction configurability | Hardcoded `RIGHT` | YAGNI. Add a `direction` parameter if a future pattern needs top-down. |
| Node sizing source | `node.measured.width` / `node.measured.height` populated by React Flow, with hardcoded fallbacks for the very first ELK pass | Robust to CSS changes; doesn't require each node type to declare its size in two places. |
| Scope of refactor | Build shared hook, apply to `CommandBusPatternDiagram` only | The other pages render placeholder content; refactoring them is wasted work. |
| Async UI handling | Render the diagram with `opacity: 0` until laid out, then switch to `opacity: 1` | Eliminates the flash where nodes briefly stack at `{0,0}` between mount and ELK completion. Whether or not to add a CSS transition is left to the implementer. |

## Architecture

### New file: `src/components/useElkLayout.ts`

Exports:

```ts
export function useElkLayout<N extends Node>(
  initialNodes: N[],
  initialEdges: Edge[],
): {
  nodes: N[];
  edges: Edge[];
  onNodesChange: OnNodesChange<N>;
  onEdgesChange: OnEdgesChange<Edge>;
  laidOut: boolean;
};
```

Internals:

- Holds `[nodes, setNodes]` via `useNodesState`, `[edges, ...]` via `useEdgesState`.
- Reads `fitView` from `useReactFlow`.
- A `useLayoutEffect` with `[]` deps:
  1. Tracks a `cancelled` flag for cleanup.
  2. Calls the pure helper `layoutWithElk(initialNodes, initialEdges)`.
  3. On resolution, if not cancelled: `setNodes(laidOut)`, set `laidOut = true`, and `requestAnimationFrame(() => fitView())`.
  4. On rejection: log to console; leave state untouched.

A sibling pure function `layoutWithElk(nodes, edges)`:

- Builds the ELK graph: `{ id: 'root', layoutOptions: ELK_OPTIONS, children: nodes.map(toElkNode), edges }`.
- `toElkNode(node)` reads `node.measured?.width ?? DEFAULT_WIDTH` and `node.measured?.height ?? DEFAULT_HEIGHT`. Defaults: `180` × `80` (a reasonable size for the existing nodes).
- Awaits `elk.layout(graph)`.
- Maps the result back: `{ ...node, position: { x: child.x, y: child.y } }`.
- Pure: same inputs → same outputs. No React, no state. This is what gets unit-tested.

ELK options:

```ts
const ELK_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.layered.spacing.nodeNodeBetweenLayers': '100',
  'elk.spacing.nodeNode': '60',
};
```

### Modified file: `src/patterns/command-bus/CommandBusPatternDiagram.tsx`

- Drop the `position: {x, y}` from each entry in the `nodes` array.
- Replace `defaultNodes` / `defaultEdges` on `<ReactFlow>` with controlled `nodes` / `edges` returned from `useElkLayout(...)`.
- Pass `onNodesChange` / `onEdgesChange` through.
- Apply `style={{ opacity: laidOut ? 1 : 0 }}` (or an equivalent CSS module class) to the `<ReactFlow>` to hide the first-paint stack.
- Wrap the diagram body in `<ReactFlowProvider>` so `useReactFlow` inside the hook works.

### Modified file: `src/pages/CommandBusPage.tsx`

No change required if the provider is added inside `CommandBusPatternDiagram`. Otherwise wrap the diagram in `<ReactFlowProvider>` at the page level.

### New dependency

`elkjs` (~200KB minified). Imported as `import ELK from 'elkjs/lib/elk.bundled.js'`. The `elk.bundled` build ships its own worker code inline.

## Data flow

```
mount
  ├─ useNodesState(initialNodes)   // no positions
  ├─ useEdgesState(initialEdges)
  └─ render 1: nodes at {0,0}, hidden (opacity 0)
       └─ React Flow measures nodes → writes measured.width/height
useLayoutEffect fires
  ├─ layoutWithElk(initialNodes, initialEdges)
  │    └─ awaits elk.layout(...)
  ├─ setNodes(positioned)          // triggers re-render
  ├─ laidOut = true                // triggers opacity 1
  └─ requestAnimationFrame(fitView)
render 2: positioned nodes visible, viewport fit
```

## Failure modes

| Scenario | Behavior |
|---|---|
| `elk.layout()` rejects | Console error; diagram stays at `opacity: 0` (acceptable — this would indicate a programming bug, not a runtime condition). |
| Component unmounts mid-layout | `cancelled` flag in effect cleanup prevents `setNodes` on unmounted component. |
| `measured.*` missing on first ELK pass | Hardcoded fallbacks (180×80). Layout will be a bit loose for smaller nodes but correct. |
| New nodes/edges added later | Not supported. Out of scope. |

## Testing

- **`src/components/useElkLayout.test.ts`** — unit-tests for the pure `layoutWithElk` function:
  - Given a 3-node line (`a → b → c`), returns nodes with strictly increasing `x` and roughly equal `y`.
  - Given a fan-out (`a → b`, `a → c`), `b` and `c` have the same `x` and different `y`.
  - Preserves all non-position fields on the input nodes.
- **`CommandBusPattern.acceptance.test.ts`** (existing) — should pass unchanged. The test asserts behavior, not positions.
- No snapshot tests for pixel coordinates.

## Out of scope (deferred)

- Re-layout when nodes or edges change after mount.
- Configurable direction.
- Applying the hook to `PatternDiagram` (the demo).
- Animated transitions between layouts.

## Files touched

- **Add:** `src/components/useElkLayout.ts`
- **Add:** `src/components/useElkLayout.test.ts`
- **Modify:** `src/patterns/command-bus/CommandBusPatternDiagram.tsx`
- **Modify:** `package.json` (add `elkjs` dependency)
