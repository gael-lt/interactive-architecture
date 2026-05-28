# Automatic Diagram Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace hardcoded `position: {x, y}` in `CommandBusPatternDiagram.tsx` with positions computed by ELK.js, packaged as a reusable `useElkLayout` hook in `src/components/`.

**Architecture:** A pure function `layoutWithElk(nodes, edges)` wraps `elk.layout()` and returns nodes with `position` set, using each node's `measured.width`/`measured.height` (populated by React Flow after first paint) and falling back to hardcoded defaults on the first ELK pass. A `useElkLayout` hook owns the React state, calls `layoutWithElk` from `useLayoutEffect`, and exposes a `laidOut` flag so the diagram can render with `opacity: 0` until positions are ready.

**Tech Stack:** React 19, `@xyflow/react` 12, `elkjs` (new dependency), Vitest, TypeScript.

**Spec:** `docs/superpowers/specs/2026-05-28-automatic-diagram-layout-design.md`

---

## File Structure

- **Add:** `src/components/useElkLayout.ts` — pure `layoutWithElk(nodes, edges)` + `useElkLayout` hook. ~80 lines.
- **Add:** `src/components/useElkLayout.test.ts` — Vitest tests for the pure `layoutWithElk` function.
- **Modify:** `src/patterns/command-bus/CommandBusPatternDiagram.tsx` — drop hardcoded positions, switch from `defaultNodes`/`defaultEdges` to controlled `nodes`/`edges` from the hook, wrap in `ReactFlowProvider`, hide until laid out.
- **Modify:** `package.json` / `package-lock.json` — adds `elkjs` to `dependencies`.

No node component files (e.g. `CommandBusNode.tsx`) are touched. No CSS module changes.

---

## Task 1: Install elkjs

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install the dependency**

```bash
npm install elkjs
```

- [ ] **Step 2: Verify `elkjs` appears in package.json**

Open `package.json` and confirm `"elkjs": "^x.y.z"` is listed under `dependencies`.

- [ ] **Step 3: Run the full check to confirm nothing is broken**

```bash
just check
```

Expected: `✅ All checks passed.`

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add elkjs dependency"
```

---

## Task 2: Write a failing test for `layoutWithElk` — linear chain

**Files:**
- Create: `src/components/useElkLayout.test.ts`

- [ ] **Step 1: Write the test file with one failing test**

Create `src/components/useElkLayout.test.ts` with this exact content:

```ts
import {describe, expect, it} from 'vitest';
import type {Edge, Node} from '@xyflow/react';
import {layoutWithElk} from './useElkLayout.ts';

describe('layoutWithElk', () => {
  it('lays out a linear chain left-to-right with strictly increasing x', async () => {
    const nodes: Node[] = [
      {id: 'a', position: {x: 0, y: 0}, data: {}},
      {id: 'b', position: {x: 0, y: 0}, data: {}},
      {id: 'c', position: {x: 0, y: 0}, data: {}},
    ];
    const edges: Edge[] = [
      {id: 'a-b', source: 'a', target: 'b'},
      {id: 'b-c', source: 'b', target: 'c'},
    ];

    const result = await layoutWithElk(nodes, edges);

    const xs = result.map((node) => node.position.x);
    expect(xs[0]).toBeLessThan(xs[1]);
    expect(xs[1]).toBeLessThan(xs[2]);
  });
});
```

- [ ] **Step 2: Run the test and verify it fails**

```bash
just test-file src/components/useElkLayout.test.ts
```

Expected: FAIL with an error about `./useElkLayout.ts` not existing or `layoutWithElk` not being exported.

---

## Task 3: Implement `layoutWithElk` to make the linear-chain test pass

**Files:**
- Create: `src/components/useElkLayout.ts`

- [ ] **Step 1: Create the module with the pure `layoutWithElk` function**

Create `src/components/useElkLayout.ts` with this exact content (the hook is added in Task 6 — we keep this task focused on the pure function so the test drives the design):

```ts
import ELK, {type ElkNode, type ElkExtendedEdge} from 'elkjs/lib/elk.bundled.js';
import type {Edge, Node} from '@xyflow/react';

const elk = new ELK();

const ELK_OPTIONS = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.layered.spacing.nodeNodeBetweenLayers': '100',
  'elk.spacing.nodeNode': '60',
};

const DEFAULT_WIDTH = 180;
const DEFAULT_HEIGHT = 80;

export async function layoutWithElk<N extends Node>(nodes: N[], edges: Edge[]): Promise<N[]> {
  const children: ElkNode[] = nodes.map((node) => ({
    id: node.id,
    width: node.measured?.width ?? DEFAULT_WIDTH,
    height: node.measured?.height ?? DEFAULT_HEIGHT,
  }));

  const elkEdges: ElkExtendedEdge[] = edges.map((edge) => ({
    id: edge.id,
    sources: [edge.source],
    targets: [edge.target],
  }));

  const laidOut = await elk.layout({
    id: 'root',
    layoutOptions: ELK_OPTIONS,
    children,
    edges: elkEdges,
  });

  const positionById = new Map<string, {x: number; y: number}>();
  for (const child of laidOut.children ?? []) {
    positionById.set(child.id, {x: child.x ?? 0, y: child.y ?? 0});
  }

  return nodes.map((node) => ({
    ...node,
    position: positionById.get(node.id) ?? node.position,
  }));
}
```

- [ ] **Step 2: Run the test and verify it passes**

```bash
just test-file src/components/useElkLayout.test.ts
```

Expected: PASS.

- [ ] **Step 3: Run the full check**

```bash
just check
```

Expected: `✅ All checks passed.`

- [ ] **Step 4: Commit**

```bash
git add src/components/useElkLayout.ts src/components/useElkLayout.test.ts
git commit -m "feat(layout): add layoutWithElk pure function"
```

---

## Task 4: Add a fan-out test (same source, parallel targets)

**Files:**
- Modify: `src/components/useElkLayout.test.ts`

- [ ] **Step 1: Append a fan-out test to the existing describe block**

Add this `it` block inside the existing `describe('layoutWithElk', ...)` in `src/components/useElkLayout.test.ts`:

```ts
  it('places fan-out targets at the same x with different y', async () => {
    const nodes: Node[] = [
      {id: 'root', position: {x: 0, y: 0}, data: {}},
      {id: 'leaf-a', position: {x: 0, y: 0}, data: {}},
      {id: 'leaf-b', position: {x: 0, y: 0}, data: {}},
    ];
    const edges: Edge[] = [
      {id: 'root-a', source: 'root', target: 'leaf-a'},
      {id: 'root-b', source: 'root', target: 'leaf-b'},
    ];

    const result = await layoutWithElk(nodes, edges);

    const leafA = result.find((node) => node.id === 'leaf-a')!;
    const leafB = result.find((node) => node.id === 'leaf-b')!;
    expect(leafA.position.x).toBe(leafB.position.x);
    expect(leafA.position.y).not.toBe(leafB.position.y);
  });
```

- [ ] **Step 2: Run the test file**

```bash
just test-file src/components/useElkLayout.test.ts
```

Expected: both tests PASS. (The fan-out test is green on arrival because the existing implementation already handles arbitrary DAGs correctly — its job is regression coverage, not design pressure.)

- [ ] **Step 3: Commit**

```bash
git add src/components/useElkLayout.test.ts
git commit -m "test(layout): cover fan-out topology in layoutWithElk"
```

---

## Task 5: Add a test that non-position fields are preserved

**Files:**
- Modify: `src/components/useElkLayout.test.ts`

- [ ] **Step 1: Append a preservation test to the describe block**

Add this `it` block inside `describe('layoutWithElk', ...)`:

```ts
  it('preserves all non-position fields on the input nodes', async () => {
    const nodes: Node[] = [
      {
        id: 'a',
        type: 'custom',
        position: {x: 0, y: 0},
        data: {marker: 'keep-me'},
      },
      {id: 'b', position: {x: 0, y: 0}, data: {}},
    ];
    const edges: Edge[] = [{id: 'a-b', source: 'a', target: 'b'}];

    const result = await layoutWithElk(nodes, edges);

    const a = result.find((node) => node.id === 'a')!;
    expect(a.type).toBe('custom');
    expect(a.data).toEqual({marker: 'keep-me'});
  });
```

- [ ] **Step 2: Run the test file**

```bash
just test-file src/components/useElkLayout.test.ts
```

Expected: all three tests PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/useElkLayout.test.ts
git commit -m "test(layout): verify layoutWithElk preserves node fields"
```

---

## Task 6: Add the `useElkLayout` hook

**Files:**
- Modify: `src/components/useElkLayout.ts`

The hook is not unit-tested directly (it depends on React Flow context and ELK's async API; that machinery would dominate the test). Its behavior is exercised end-to-end when Task 7 wires it into the diagram and we verify in the browser.

- [ ] **Step 1: Add hook imports to the top of `useElkLayout.ts`**

Open `src/components/useElkLayout.ts` and replace the existing `import` lines at the top with:

```ts
import ELK, {type ElkNode, type ElkExtendedEdge} from 'elkjs/lib/elk.bundled.js';
import {useLayoutEffect, useState} from 'react';
import {
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
```

- [ ] **Step 2: Append the hook to the bottom of the same file**

After the existing `layoutWithElk` function, add:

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
} {
  const [nodes, setNodes, onNodesChange] = useNodesState<N>(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const [laidOut, setLaidOut] = useState(false);
  const {fitView} = useReactFlow();

  useLayoutEffect(() => {
    let cancelled = false;
    layoutWithElk(initialNodes, initialEdges)
      .then((positioned) => {
        if (cancelled) return;
        setNodes(positioned);
        setLaidOut(true);
        window.requestAnimationFrame(() => {
          void fitView();
        });
      })
      .catch((error) => {
        console.error('useElkLayout: ELK layout failed', error);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {nodes, edges, onNodesChange, onEdgesChange, laidOut};
}
```

- [ ] **Step 3: Run typecheck**

```bash
just typecheck
```

Expected: no errors. If `useNodesState<N>` complains about generic constraints, change it to `useNodesState(initialNodes as Node[])` and cast the return on the way out — but try the typed form first.

- [ ] **Step 4: Run the full check**

```bash
just check
```

Expected: `✅ All checks passed.`

- [ ] **Step 5: Commit**

```bash
git add src/components/useElkLayout.ts
git commit -m "feat(layout): add useElkLayout hook"
```

---

## Task 7: Wire `useElkLayout` into `CommandBusPatternDiagram`

**Files:**
- Modify: `src/patterns/command-bus/CommandBusPatternDiagram.tsx`

- [ ] **Step 1: Replace the file contents**

Overwrite `src/patterns/command-bus/CommandBusPatternDiagram.tsx` with:

```tsx
import {useMemo} from 'react';
import {type Edge, type Node, ReactFlow, ReactFlowProvider} from '@xyflow/react';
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
import {useElkLayout} from '../../components/useElkLayout.ts';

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

    const initialEdges: Edge[] = [
      {id: 'client-to-commandBus', source: 'client', target: 'commandBus'},
      {id: 'commandBus-to-changeShapeHandler', source: 'commandBus', target: 'changeShapeHandler'},
      {id: 'commandBus-to-changeColorHandler', source: 'commandBus', target: 'changeColorHandler'},
    ];

    return {context, initialNodes, initialEdges};
  }, []);

  const {nodes, edges, onNodesChange, onEdgesChange, laidOut} = useElkLayout(initialNodes, initialEdges);

  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={{style: {strokeDasharray: '4 4'}, selectable: false}}
        fitView
        zoomOnScroll
        nodesDraggable={false}
        proOptions={{hideAttribution: true}}
        style={{opacity: laidOut ? 1 : 0}}
      >
        <ExplainTooltip context={context} />
      </ReactFlow>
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

Key changes from the previous version:
- `position: {x: 0, y: 0}` placeholders on every node (ELK fills them in).
- Switched from `defaultNodes`/`defaultEdges` to controlled `nodes`/`edges`.
- Inner component wrapped in `<ReactFlowProvider>` so `useReactFlow` inside `useElkLayout` finds context.
- `style={{opacity: laidOut ? 1 : 0}}` hides the initial-stack frame.

- [ ] **Step 2: Run the acceptance test (must still pass — it tests behavior, not positions)**

```bash
just test-file src/patterns/command-bus/CommandBusPattern.acceptance.test.ts
```

Expected: both tests PASS.

- [ ] **Step 3: Run the full check**

```bash
just check
```

Expected: `✅ All checks passed.`

- [ ] **Step 4: Manual browser verification**

Start the dev server:

```bash
just dev
```

In a browser, open the dev server URL and navigate to `/command-bus`. Verify:
- The four nodes (client, command bus, change-shape handler, change-color handler) appear without overlapping.
- They are laid out left-to-right.
- The two handlers are stacked vertically on the right of the bus.
- No visible flash of stacked nodes at the top-left before layout.
- Clicking "Change shape" and "Change color" still triggers the explain tooltip pause as before.
- The diagram fits the container (no need to scroll/zoom out to see all nodes).

Stop the dev server with Ctrl+C when done.

- [ ] **Step 5: Commit**

```bash
git add src/patterns/command-bus/CommandBusPatternDiagram.tsx
git commit -m "feat(command-bus): replace hardcoded positions with ELK auto-layout"
```

---

## Done

After Task 7:
- `CommandBusPatternDiagram.tsx` no longer contains any `position: {x: <number>, y: <number>}` literals.
- The new `useElkLayout` hook and `layoutWithElk` function are reusable for future pattern diagrams (`EventBus`, `QueryBus`) when their real diagrams are built — at that point, they'll need to wrap their diagrams in `ReactFlowProvider` and consume the hook the same way.
- `PatternDiagram.tsx` (the demo) is intentionally untouched.
