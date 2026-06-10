# Query Bus Pattern Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the Query Bus interactive diagram following the existing Event Bus and Command Bus patterns, with a typed return value and a visual return edge.

**Architecture:** Mirror the Command Bus structure exactly — base class `Query`, typed `QueryHandler<Q, R>`, `QueryBus` iteration-and-match dispatch, `GetItemQuery`/`GetItemHandler` concrete pair, React Flow nodes and CSS, pattern diagram wireframe. The only new element is a `handler → bus` return edge in the diagram wiring.

**Tech Stack:** TypeScript, React, React Flow, CSS Modules, Vitest.

---

## File Inventory

### New files (`/src/patterns/query-bus/`)

| File | Responsibility |
|------|----------------|
| `Query.ts` | Empty base class for all queries |
| `QueryHandler.ts` | Generic interface: `shouldHandle(q)` + `handle(q): Promise<R>` |
| `QueryBus.tsx` | Bus class: register handlers, iterate, match one, return result |
| `QueryBusClient.tsx` | Client class: build `GetItemQuery`, dispatch, await result |
| `GetItemQuery.ts` | Concrete query carrying `id: ItemId` |
| `GetItemHandler.tsx` | Concrete handler: matches `GetItemQuery`, returns `ItemResult` |
| `QueryBusClientNode.tsx` | React Flow node: action button + result display panel |
| `QueryBusClientNode.module.css` | Client node styling (border, buttons, result badge) |
| `QueryBusNode.tsx` | React Flow node: orange cylinder SVG |
| `QueryBusNode.module.css` | Bus node styling (cylinder strokes, labels) |
| `GetItemHandlerNode.tsx` | React Flow node: handler box |
| `GetItemHandlerNode.module.css` | Handler node styling (border, labels) |
| `QueryBusPatternDiagram.tsx` | Wireframe: nodeTypes, createPattern, PatternConfig |
| `QueryBusPatternIntro.tsx` | Intro HTML for the detail panel |
| `QueryBusPattern.acceptance.test.ts` | Acceptance tests: dispatch invokes handler, returns value |

### Modified files

| File | Change |
|------|--------|
| `src/patterns/PatternComponentsColors.module.css` | Add `--queryBus-color`, `--query-color`, `--queryHandler-color` and `-rgb`/`-ghost` variants |
| `src/patterns/Explanation.module.css` | Add `.queryBus`, `.query`, `.queryHandler` class rules |
| `src/pages/QueryBusPage.tsx` | Import `QueryBusPatternDiagram` instead of non-exported `PatternDiagram` |

---

## Task Decomposition

---

### Task 1: CSS variables and explanation classes

**Files:**
- Modify: `src/patterns/PatternComponentsColors.module.css`
- Modify: `src/patterns/Explanation.module.css`

- [ ] **Step 1: Add CSS variables for query-bus components**

```css
/* Append to src/patterns/PatternComponentsColors.module.css */

  --queryBus-color: var(--orange);
  --queryBus-color-rgb: var(--orange-rgb);
  --queryBus-color-ghost: var(--orange-ghost);

  --query-color: var(--blue);
  --query-color-rgb: var(--blue-rgb);
  --query-color-ghost: var(--blue-ghost);

  --queryHandler-color: var(--orange);
  --queryHandler-color-rgb: var(--orange-rgb);
  --queryHandler-color-ghost: var(--orange-ghost);
```

- [ ] **Step 2: Add explanation CSS classes**

```css
/* Append to src/patterns/Explanation.module.css */

.queryBus {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--queryBus-color);
    background: var(--queryBus-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}

.query {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--query-color);
    background: var(--query-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}

.queryHandler {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--queryHandler-color);
    background: var(--queryHandler-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/PatternComponentsColors.module.css src/patterns/Explanation.module.css
git commit -m "style: add query-bus CSS variables and explanation classes"
```

---

### Task 2: Base query type and handler interface

**Files:**
- Create: `src/patterns/query-bus/Query.ts`
- Create: `src/patterns/query-bus/QueryHandler.ts`

- [ ] **Step 1: Create `Query.ts`**

```ts
export class Query {

}
```

- [ ] **Step 2: Create `QueryHandler.ts`**

```ts
import {Query} from "./Query.ts";

export interface QueryHandler<QueryType extends Query, ResultType> {

    shouldHandle(query: QueryType): boolean

    handle(query: QueryType): Promise<ResultType>
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/Query.ts src/patterns/query-bus/QueryHandler.ts
git commit -m "feat(query-bus): add base Query class and QueryHandler interface"
```

---

### Task 3: Concrete query and result type

**Files:**
- Create: `src/patterns/query-bus/GetItemQuery.ts`
- Modify: `src/patterns/query-bus/QueryHandler.ts` (no change needed, just confirms the generic shape)

- [ ] **Step 1: Create `GetItemQuery.ts`**

```ts
import {Query} from "./Query.ts";
import type {ItemId} from "../ItemId.ts";

export class GetItemQuery extends Query {
    public readonly id: ItemId

    public constructor(id: ItemId) {
        super();
        this.id = id
    }
}
```

- [ ] **Step 2: Define `ItemResult` type**

Create a file `src/patterns/query-bus/ItemResult.ts`:

```ts
import type {Color} from "../Color.ts";
import type {Shape} from "../Shape.ts";

export type ItemResult = {
    shape: Shape;
    color: Color;
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/GetItemQuery.ts src/patterns/query-bus/ItemResult.ts
git commit -m "feat(query-bus): add GetItemQuery and ItemResult types"
```

---

### Task 4: QueryBus implementation

**Files:**
- Create: `src/patterns/query-bus/QueryBus.tsx`

- [ ] **Step 1: Create `QueryBus.tsx`**

```tsx
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {Query} from "./Query.ts";
import type {QueryHandler} from "./QueryHandler.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class QueryBus extends ArchitectureComponent {
    public componentName = () => QueryBus.name;
    private readonly handlers = new Set<QueryHandler<object, unknown>>()

    constructor(context: ExecutionContext) {
        super(context);
    }

    register(handler: QueryHandler<object, unknown>) {
        this.handlers.add(handler)
    }

    async dispatch<ResultType>(query: Query): Promise<ResultType> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        )

        for (const handler of this.handlers) {
            if (handler.shouldHandle(query)) {
                return handler.handle(query) as Promise<ResultType>
            }
        }

        throw new Error(`No handler found for query ${query.constructor.name}`)
    }

    private getTooltip(query: Query) {
        return `The Query Bus routes the ${query.constructor.name} query to the corresponding Query Handler.`;
    }

    private getDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.queryBus}>bus</span> routes the <span className={patternsStyles.query}>{query.constructor.name}</span> query to the corresponding <span className={patternsStyles.queryHandler}>handler</span>.
                Each <span className={patternsStyles.query}>query</span> can only be matched to a single <span className={patternsStyles.queryHandler}>handler</span>.
            </p>
            <p>
                This indirection is the whole point of the pattern: producers
                and consumers remain fully decoupled, so either side can evolve
                independently without affecting the other.
            </p>
        </>
    }
}
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/patterns/query-bus/QueryBus.tsx
git commit -m "feat(query-bus): implement QueryBus with typed dispatch"
```

---

### Task 5: GetItemHandler implementation

**Files:**
- Create: `src/patterns/query-bus/GetItemHandler.tsx`

- [ ] **Step 1: Create `GetItemHandler.tsx`**

```tsx
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemQuery} from "./GetItemQuery.ts";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";

export class GetItemHandler extends ArchitectureComponent implements QueryHandler<GetItemQuery, ItemResult> {
    public componentName = () => GetItemHandler.name;

    constructor(context: ExecutionContext) {
        super(context);
    }

    public shouldHandle(query: GetItemQuery): boolean {
        return query instanceof GetItemQuery
    }

    public async handle(query: GetItemQuery): Promise<ItemResult> {
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            true,
        );
        return {shape: 'circle', color: 'cyan'}
    }

    private getTooltip(query: GetItemQuery) {
        return `The ${this.constructor.name} handles the ${query.constructor.name} query.`;
    }

    private getDetailedExplanation(query: GetItemQuery) {
        return <>
            <p>
                The <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> executes the <span className={patternsStyles.query}>{query.constructor.name}</span> query — the place where the read
                operation actually happens.
            </p>
            <p>
                It returns an <span className={patternsStyles.queryHandler}>{this.constructor.name}</span> containing the requested data.
            </p>
        </>
    }
}
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/patterns/query-bus/GetItemHandler.tsx
git commit -m "feat(query-bus): add GetItemHandler returning ItemResult"
```

---

### Task 6: QueryBusClient implementation

**Files:**
- Create: `src/patterns/query-bus/QueryBusClient.tsx`

- [ ] **Step 1: Create `QueryBusClient.tsx`**

```tsx
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {GetItemQuery} from "./GetItemQuery.ts";
import {QueryBus} from "./QueryBus.tsx";
import type {Query} from "./Query.ts";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export class QueryBusClient extends ArchitectureComponent {
    public componentName = () => QueryBusClient.name;
    private readonly queryBus: QueryBus;

    constructor(context: ExecutionContext, queryBus: QueryBus) {
        super(context);
        this.queryBus = queryBus;
    }

    async onGetItem(): Promise<ItemResult> {
        const query = new GetItemQuery('item-1');
        await this.explain(
            this.getTooltip(query),
            this.getDetailedExplanation(query),
            false,
        );
        return this.queryBus.dispatch<ItemResult>(query);
    }

    private getTooltip(query: Query) {
        return `The client dispatches a ${query.constructor.name} query.`;
    }

    private getDetailedExplanation(query: Query) {
        return <>
            <p>
                The <span className={patternsStyles.client}>client</span> builds a <span className={patternsStyles.query}>{query.constructor.name}</span> query carrying the
                target item id, then hands it to the <span className={patternsStyles.queryBus}>Query Bus</span>.
            </p>
            <p>
                The <span className={patternsStyles.client}>client</span> never knows which <span className={patternsStyles.queryHandler}>handler</span> will run. It only knows how to
                describe the read request as a <span className={patternsStyles.query}>query</span> object.
            </p>
        </>
    }
}
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/patterns/query-bus/QueryBusClient.tsx
git commit -m "feat(query-bus): add QueryBusClient dispatching GetItemQuery"
```

---

### Task 7: React Flow nodes — QueryBusNode

**Files:**
- Create: `src/patterns/query-bus/QueryBusNode.tsx`
- Create: `src/patterns/query-bus/QueryBusNode.module.css`

- [ ] **Step 1: Create `QueryBusNode.tsx`**

```tsx
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './QueryBusNode.module.css';
import {QueryBus} from './QueryBus.tsx';

export type QueryBusNodeData = {
  model: QueryBus;
};

type QueryBusNodeType = Node<QueryBusNodeData, 'QueryBus'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function QueryBusNode(_props: NodeProps<QueryBusNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} style={{left: 8}} />
      <svg
        className={styles.cylinder}
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M 20 4 A 12 36 0 0 0 20 76" className={styles.cap} />
        <line x1="20" y1="4" x2="180" y2="4" className={styles.side} />
        <line x1="20" y1="76" x2="180" y2="76" className={styles.side} />
        <ellipse cx="180" cy="40" rx="12" ry="36" className={styles.cap} />
      </svg>
      <div className={styles.label}>
        <span className={styles.typeLabel}>QUERY BUS</span>
        <span className={styles.name}>QueryBus</span>
      </div>
      <Handle type="source" position={Position.Right} style={{right: 8}} />
    </div>
  );
}
```

- [ ] **Step 2: Create `QueryBusNode.module.css`**

```css
.node {
  position: relative;
  width: 200px;
  height: 80px;
  font-family: var(--font-mono);
}

.cylinder {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.cap {
  fill: transparent;
  stroke: var(--queryBus-color);
  stroke-width: 1;
}

.side {
  stroke: var(--queryBus-color);
  stroke-width: 1;
}

.label {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  pointer-events: none;
}

.typeLabel {
  font-size: 8px;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.name {
  font-size: 10px;
  color: var(--queryBus-color);
  letter-spacing: 1px;
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/QueryBusNode.tsx src/patterns/query-bus/QueryBusNode.module.css
git commit -m "feat(query-bus): add QueryBusNode React Flow component"
```

---

### Task 8: React Flow nodes — GetItemHandlerNode

**Files:**
- Create: `src/patterns/query-bus/GetItemHandlerNode.tsx`
- Create: `src/patterns/query-bus/GetItemHandlerNode.module.css`

- [ ] **Step 1: Create `GetItemHandlerNode.tsx`**

```tsx
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './GetItemHandlerNode.module.css';
import {GetItemHandler} from './GetItemHandler.tsx';

export type GetItemHandlerNodeData = {
  model: GetItemHandler;
};

type GetItemHandlerNodeType = Node<GetItemHandlerNodeData, 'GetItemHandler'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function GetItemHandlerNode(_props: NodeProps<GetItemHandlerNodeType>) {
  return (
    <div className={styles.node}>
      <Handle type="target" position={Position.Left} />
      <span className={styles.typeLabel}>HANDLER</span>
      <span className={styles.name}>GetItemHandler</span>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
```

Note: The `type="source"` Handle on the right is new (not present in Command Bus handler nodes). It enables the return edge `handler → bus`.

- [ ] **Step 2: Create `GetItemHandlerNode.module.css`**

```css
.node {
  padding: 8px 12px;
  border: 1px solid var(--queryHandler-color);
  background: transparent;
  font-family: var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 160px;
  position: relative;
}

.typeLabel {
  font-size: 8px;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.name {
  font-size: 10px;
  color: var(--queryHandler-color);
  letter-spacing: 1px;
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/GetItemHandlerNode.tsx src/patterns/query-bus/GetItemHandlerNode.module.css
git commit -m "feat(query-bus): add GetItemHandlerNode with source handle for return edge"
```

---

### Task 9: React Flow nodes — QueryBusClientNode with result display

**Files:**
- Create: `src/patterns/query-bus/QueryBusClientNode.tsx`
- Create: `src/patterns/query-bus/QueryBusClientNode.module.css`

- [ ] **Step 1: Create `QueryBusClientNode.tsx`**

```tsx
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState} from 'react';
import styles from './QueryBusClientNode.module.css';
import {QueryBusClient} from './QueryBusClient.tsx';
import type {ItemResult} from './ItemResult.ts';

export type QueryBusClientNodeData = {
  model: QueryBusClient;
};

type QueryBusClientNodeType = Node<QueryBusClientNodeData, 'QueryBusClient'>;

export function QueryBusClientNode({data}: NodeProps<QueryBusClientNodeType>) {
  const [result, setResult] = useState<ItemResult | null>(null);

  const handleClick = async () => {
    const itemResult = await data.model.onGetItem();
    setResult(itemResult);
  };

  return (
    <div className={styles.node}>
      <span className={styles.typeLabel}>CLIENT</span>
      <span className={styles.name}>dispatch(query)</span>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          onClick={() => { void handleClick(); }}
        >
          Get item
        </button>
      </div>
      {result !== null && (
        <div className={styles.result}>
          <span className={styles.resultLabel}>Result:</span>
          <span className={styles.resultValue}>shape={result.shape}, color={result.color}</span>
        </div>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
```

- [ ] **Step 2: Create `QueryBusClientNode.module.css`**

```css
.node {
  padding: 10px 12px;
  border: 1px solid var(--client-color);
  background: transparent;
  font-family: var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 180px;
}

.typeLabel {
  font-size: 8px;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.name {
  font-size: 10px;
  color: var(--client-color);
  letter-spacing: 1px;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}

.button {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--client-color);
  background: transparent;
  border: 1px solid rgba(var(--client-color-rgb), 0.5);
  padding: 4px 8px;
  cursor: pointer;
  letter-spacing: 0.5px;
  text-align: left;
  transition: background 150ms ease, border-color 150ms ease;
}

.button:hover {
  background: rgba(var(--client-color-rgb), 0.08);
  border-color: var(--client-color);
}

.result {
  margin-top: 4px;
  padding: 4px 6px;
  border: 1px solid rgba(var(--client-color-rgb), 0.3);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.resultLabel {
  font-size: 8px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.resultValue {
  font-size: 9px;
  color: var(--client-color);
}
```

- [ ] **Step 3: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/QueryBusClientNode.tsx src/patterns/query-bus/QueryBusClientNode.module.css
git commit -m "feat(query-bus): add QueryBusClientNode with result display"
```

---

### Task 10: Pattern intro component

**Files:**
- Create: `src/patterns/query-bus/QueryBusPatternIntro.tsx`

- [ ] **Step 1: Create `QueryBusPatternIntro.tsx`**

```tsx
import patternsStyles from '../Explanation.module.css';
import styles from '../PatternIntro.module.css';
import type {ReactNode} from "react";

export const queryBusPatternIntro: ReactNode =
    <>
        <div className={styles.intro}>
            <h2 className={styles.heading}>About the Query Bus</h2>
            <p className={styles.body}>
                A <span className={patternsStyles.query}>Query</span> is an object that describes a read request. A <span className={patternsStyles.queryBus}>Query Bus</span> receives <span className={patternsStyles.query}>queries</span> from
                producers and routes them to the one <span className={patternsStyles.queryHandler}>handler</span> that knows how to
                answer each kind.
            </p>
            <p className={styles.body}>
                Unlike commands and events, queries <strong>return data</strong>. The <span className={patternsStyles.queryBus}>bus</span> forwards the result back to the <span className={patternsStyles.client}>client</span>,
                so producers stay decoupled from consumers while still receiving the information they need.
            </p>
            <p className={styles.hint}>
                Click the button on the diagram to step through a query dispatch.
            </p>
        </div>
    </>;
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/patterns/query-bus/QueryBusPatternIntro.tsx
git commit -m "docs(query-bus): add QueryBusPatternIntro explanation"
```

---

### Task 11: Pattern diagram wireframe

**Files:**
- Create: `src/patterns/query-bus/QueryBusPatternDiagram.tsx`

- [ ] **Step 1: Create `QueryBusPatternDiagram.tsx`**

```tsx
import {
  ArchitecturePatternDiagram,
  type PatternConfig,
} from '../ArchitecturePatternDiagram.tsx';
import {GetItemHandler} from './GetItemHandler.tsx';
import {GetItemHandlerNode} from './GetItemHandlerNode.tsx';
import {QueryBus} from './QueryBus.tsx';
import {QueryBusClient} from './QueryBusClient.tsx';
import {QueryBusClientNode} from './QueryBusClientNode.tsx';
import {QueryBusNode} from './QueryBusNode.tsx';
import {queryBusPatternIntro} from './QueryBusPatternIntro.tsx';

const nodeTypes = {
  QueryBusClient: QueryBusClientNode,
  QueryBus: QueryBusNode,
  GetItemHandler: GetItemHandlerNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
  const getItemHandler = new GetItemHandler(context);
  const queryBus = new QueryBus(context);
  queryBus.register(getItemHandler);
  const client = new QueryBusClient(context, queryBus);

  return {
    components: [client, queryBus, getItemHandler],
    edges: [
      {source: client, target: queryBus},
      {source: queryBus, target: getItemHandler},
      {source: getItemHandler, target: queryBus},
    ],
  };
};

const config: PatternConfig = {
  nodeTypes,
  createPattern,
  intro: queryBusPatternIntro,
};

export function QueryBusPatternDiagram() {
  return <ArchitecturePatternDiagram config={config} />;
}
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/patterns/query-bus/QueryBusPatternDiagram.tsx
git commit -m "feat(query-bus): add QueryBusPatternDiagram wireframe"
```

---

### Task 12: Wire QueryBusPage

**Files:**
- Modify: `src/pages/QueryBusPage.tsx`

- [ ] **Step 1: Update imports in `QueryBusPage.tsx`**

```tsx
import {QueryBusPatternDiagram} from "../patterns/query-bus/QueryBusPatternDiagram.tsx";

export function QueryBusPage() {
  return <QueryBusPatternDiagram />;
}
```

- [ ] **Step 2: Run typecheck**

Run: `just typecheck`

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/pages/QueryBusPage.tsx
git commit -m "feat(query-bus): wire QueryBusPatternDiagram into QueryBusPage"
```

---

### Task 13: Acceptance tests

**Files:**
- Create: `src/patterns/query-bus/QueryBusPattern.acceptance.test.ts`

- [ ] **Step 1: Create the test file**

```ts
import {describe, expect, it} from 'vitest';
import {Query} from "./Query.ts";
import type {QueryHandler} from "./QueryHandler.ts";
import {GetItemHandler} from "./GetItemHandler.tsx";
import {GetItemQuery} from "./GetItemQuery.ts";
import {QueryBus} from "./QueryBus.tsx";
import {QueryBusClient} from "./QueryBusClient.tsx";
import type {ItemResult} from "./ItemResult.ts";
import {ExecutionContext} from "../ExecutionContext.ts";

class HandlerSpy<QueryType extends Query> implements QueryHandler<QueryType, ItemResult> {
    private readonly handler
    private called = false

    public constructor(handler: QueryHandler<QueryType, ItemResult>) {
        this.handler = handler
    }

    public shouldHandle(query: QueryType): boolean {
        return this.handler.shouldHandle(query)
    }

    public async handle(query: QueryType): Promise<ItemResult> {
        this.called = true
        return this.handler.handle(query)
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

describe('QueryBusPattern', () => {
    it('when the client asks for an item, the GetItemHandler is called', async () => {
        // given
        const context = autoResumingContext();

        const getItemHandler = new HandlerSpy(new GetItemHandler(context))
        const queryBus = new QueryBus(context)
        queryBus.register(getItemHandler)
        const client = new QueryBusClient(context, queryBus)

        // when
        await client.onGetItem()

        // then
        expect(getItemHandler.haveBeenCalled()).toBe(true);
    })

    it('when the client asks for an item, the result contains shape and color', async () => {
        // given
        const context = autoResumingContext();

        const getItemHandler = new HandlerSpy(new GetItemHandler(context))
        const queryBus = new QueryBus(context)
        queryBus.register(getItemHandler)
        const client = new QueryBusClient(context, queryBus)

        // when
        const result = await client.onGetItem()

        // then
        expect(result).toEqual({shape: 'circle', color: 'cyan'});
    })
})
```

- [ ] **Step 2: Run tests**

Run: `just test-file src/patterns/query-bus/QueryBusPattern.acceptance.test.ts`

Expected: 2 tests, both PASS

- [ ] **Step 3: Run full test suite**

Run: `just test-ci`

Expected: All tests PASS (existing + new)

- [ ] **Step 4: Commit**

```bash
git add src/patterns/query-bus/QueryBusPattern.acceptance.test.ts
git commit -m "test(query-bus): add acceptance tests for QueryBus pattern"
```

---

## Self-Review

**Spec coverage check:**
- `Query` base class → Task 2 ✓
- `QueryHandler<Q, R>` interface → Task 2 ✓
- `GetItemQuery`/`ItemResult` → Task 3 ✓
- `QueryBus` with typed dispatch → Task 4 ✓
- `QueryBusClient` with `await` → Task 6 ✓
- `GetItemHandler` returning hardcoded result → Task 5 ✓
- React Flow nodes (client, bus, handler) → Tasks 7-9 ✓
- Return edge `handler → bus` → Task 11 (edge wiring) ✓
- Client result display → Task 9 (local React state) ✓
- CSS variables → Task 1 ✓
- Pattern intro → Task 10 ✓
- Page wiring → Task 12 ✓
- Acceptance tests → Task 13 ✓

**Placeholder scan:** No TBDs, TODOs, or vague instructions. Every step has exact file paths, exact code, exact commands, and expected output.

**Type consistency check:**
- `QueryHandler<QueryType, ResultType>` generic → used consistently across QueryBus, GetItemHandler, HandlerSpy
- `QueryBus.dispatch<ResultType>(query)` → returns `Promise<ResultType>`
- `QueryBusClient.onGetItem()` → returns `Promise<ItemResult>`
- All file names, class names, and React component names are consistent with the spec.
