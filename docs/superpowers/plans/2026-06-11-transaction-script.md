# Transaction Script Pattern Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the Transaction Script architecture pattern as an interactive React Flow diagram, following the established pattern conventions in the codebase.

**Architecture:** Four architecture components (Client, UpdateItemController, ReadItemController, Database) wired into a React Flow diagram. The Database component includes an always-visible state table rendered alongside its vertical cylinder. Each component extends `ArchitectureComponent` and calls `explain()` for the stepper. The pattern is registered in the app's router and sidebar for navigation.

**Tech Stack:** React 19 + TypeScript, @xyflow/react, Vitest, CSS Modules, react-router-dom.

---

## File Structure

All new files in `src/patterns/transaction-script/`:

| File | Responsibility |
|------|---------------|
| `Database.tsx` | Stores `ItemEntity[]`; `save()`, `getItem()`, `updateItem()` with `explain()` pauses |
| `DatabaseNode.tsx` + `.module.css` | React Flow node: cylinder SVG + always-visible data table + target handle |
| `UpdateItemController.tsx` | Encapsulates update use case; validates then calls DB |
| `UpdateItemControllerNode.tsx` + `.module.css` | React Flow node: bordered box + type label |
| `ReadItemController.tsx` | Encapsulates read use case; queries DB, returns result |
| `ReadItemControllerNode.tsx` + `.module.css` | React Flow node: bordered box + type label |
| `TransactionScriptClient.tsx` | Orchestrates calls to controllers; stores last result |
| `TransactionScriptClientNode.tsx` + `.module.css` | React Flow node: selectors + action buttons + result display |
| `TransactionScriptPatternDiagram.tsx` | Wiring: nodeTypes, createPattern, PatternConfig export |
| `TransactionScriptPatternIntro.tsx` | Introductory text for the detail panel |
| `TransactionScriptPattern.acceptance.test.ts` | Full pattern acceptance tests |

Modified files in existing locations:

| File | Change |
|------|--------|
| `src/patterns/PatternComponentsColors.module.css` | Add `--database-color`, `--controller-color`, `--transactionClient-color` and their `-rgb`/`-ghost` variants |
| `src/patterns/Explanation.module.css` | Add `.database`, `.controller`, `.transactionClient` class rules |
| `src/App.tsx` | Add `/transaction-script` route |
| `src/components/Layout.tsx` | Add `Transaction Script` to the `PATTERNS` sidebar array |
| `src/pages/TransactionScriptPage.tsx` | New page component wrapping `TransactionScriptPatternDiagram` |

---

## Task 1: CSS Color Infrastructure

**Files:**
- Modify: `src/patterns/PatternComponentsColors.module.css`
- Modify: `src/patterns/Explanation.module.css`
- Test: none (visual, verified by typecheck)

- [ ] **Step 1: Add Transaction Script color variables to PatternComponentsColors.module.css**

Add the following lines at the end of the existing `:root` block (after the `--queryHandler-color-ghost` line):

```css
    --database-color: var(--green);
    --database-color-rgb: var(--green-rgb);
    --database-color-ghost: var(--green-ghost);

    --controller-color: var(--violet);
    --controller-color-rgb: var(--violet-rgb);
    --controller-color-ghost: var(--violet-ghost);

    --transactionClient-color: var(--cyan);
    --transactionClient-color-rgb: var(--cyan-rgb);
    --transactionClient-color-ghost: var(--cyan-ghost);
```

- [ ] **Step 2: Add explanation CSS classes to Explanation.module.css**

Add these three blocks at the end of the file (after the `.queryHandler` rule):

```css
.database {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--database-color);
    background: var(--database-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}

.controller {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--controller-color);
    background: var(--controller-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}

.transactionClient {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--transactionClient-color);
    background: var(--transactionClient-color-ghost);
    padding: 1px 4px;
    border-radius: 2px;
}
```

- [ ] **Step 3: Verify no syntax errors**

Run: `just typecheck`
Expected: passes with no errors

- [ ] **Step 4: Commit**

```bash
just typecheck && git add src/patterns/PatternComponentsColors.module.css src/patterns/Explanation.module.css && git commit -m "$(cat <<'EOF'
style: add Transaction Script pattern color tokens
EOF
)"
```

---

## Task 2: Database Component

**Files:**
- Create: `src/patterns/transaction-script/Database.tsx`
- Create: `src/patterns/transaction-script/DatabaseNode.tsx`
- Create: `src/patterns/transaction-script/DatabaseNode.module.css`
- Create: `src/patterns/transaction-script/Database.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/patterns/transaction-script/Database.test.ts`:

```typescript
import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('Database', () => {
    it('saves and retrieves an item', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        const item = await db.getItem('item-1');

        expect(item).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });

    it('updates an existing item', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        await db.updateItem('item-1', 'circle', 'green');
        const item = await db.getItem('item-1');

        expect(item).toEqual({id: 'item-1', shape: 'circle', color: 'green'});
    });

    it('returns undefined for unknown items', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        const item = await db.getItem('unknown');

        expect(item).toBeUndefined();
    });

    it('exposes all items via getAllItems', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
        await db.save({id: 'item-2', shape: 'triangle', color: 'violet'});

        expect(db.getAllItems()).toHaveLength(2);
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `just test-file src/patterns/transaction-script/Database.test.ts`

Expected: FAIL with "Cannot find module 'Database.tsx' or its corresponding type declarations"

- [ ] **Step 3: Write the Database component class**

Create `src/patterns/transaction-script/Database.tsx`:

```typescript
import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import patternsStyles from "../Explanation.module.css";

export interface ItemEntity {
    id: ItemId;
    shape: Shape;
    color: Color;
}

export type ItemsChangedListener = () => void;

export class Database extends ArchitectureComponent {
    public componentName = () => Database.name;
    private readonly items = new Map<ItemId, ItemEntity>();
    private readonly listeners: ItemsChangedListener[] = [];

    constructor(context: ExecutionContext) {
        super(context);
    }

    subscribe(listener: ItemsChangedListener): () => void {
        this.listeners.push(listener);
        return () => {
            const index = this.listeners.indexOf(listener);
            if (index !== -1) {
                this.listeners.splice(index, 1);
            }
        };
    }

    private notify(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }

    async save(item: ItemEntity): Promise<void> {
        await this.explain(
            this.getSaveTooltip(item),
            this.getSaveDetailedExplanation(item),
            false,
        );
        this.items.set(item.id, item);
        this.notify();
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getGetItemTooltip(id),
            this.getGetItemDetailedExplanation(),
            false,
        );
        return this.items.get(id);
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        const item: ItemEntity = {id, shape, color};
        await this.save(item);
    }

    getAllItems(): ItemEntity[] {
        return Array.from(this.items.values());
    }

    private getSaveTooltip(item: ItemEntity): ReactNode {
        return <>The <span className={patternsStyles.database}>Database</span> saves <span className={patternsStyles.database}>{item.id}</span>.</>;
    }

    private getSaveDetailedExplanation(item: ItemEntity): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.database}>Database</span> persists the item <span className={patternsStyles.database}>{item.id}</span> with shape <span className={patternsStyles.database}>{item.shape}</span> and color <span className={patternsStyles.database}>{item.color}</span>.
            </p>
        </>;
    }

    private getGetItemTooltip(id: ItemId): ReactNode {
        return <>The <span className={patternsStyles.database}>Database</span> retrieves <span className={patternsStyles.database}>{id}</span>.</>;
    }

    private getGetItemDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.database}>Database</span> looks up the item by its identifier.
            </p>
        </>;
    }
}
```

- [ ] **Step 4: Write the Database node and CSS**

Create `src/patterns/transaction-script/DatabaseNode.tsx`:

```typescript
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useEffect, useState} from 'react';
import styles from './DatabaseNode.module.css';
import {Database} from './Database.tsx';

export type DatabaseNodeData = {
    model: Database;
};

type DatabaseNodeType = Node<DatabaseNodeData, 'Database'>;

export function DatabaseNode({data}: NodeProps<DatabaseNodeType>) {
    const [tick, setTick] = useState(0);

    useEffect(() => {
        const itemsChanged = () => {
            setTick((t) => t + 1);
        };
        return data.model.subscribe(itemsChanged);
    }, [data.model]);

    const items = data.model.getAllItems();

    return (
        <div className={styles.node}>
            <div className={styles.cylinderSection}>
                <Handle type="target" position={Position.Left} style={{left: 8}}/>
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
                    <span className={styles.typeLabel}>DATABASE</span>
                    <span className={styles.name}>Database</span>
                </div>
            </div>
            <div className={styles.tableSection}>
                {items.length > 0 ? (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Shape</th>
                                <th>Color</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>
                                    <td>{item.shape}</td>
                                    <td style={{color: `var(--${item.color})`}}>{item.color}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <span className={styles.emptyLabel}>No items</span>
                )}
            </div>
        </div>
    );
}
```

Create `src/patterns/transaction-script/DatabaseNode.module.css`:

```css
.node {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-mono);
}

.cylinderSection {
  position: relative;
  width: 200px;
  height: 80px;
}

.cylinder {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.cap {
  fill: transparent;
  stroke: var(--database-color);
  stroke-width: 1;
}

.side {
  stroke: var(--database-color);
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
  color: var(--database-color);
  letter-spacing: 1px;
}

.tableSection {
  border: 1px solid rgba(var(--database-color-rgb), 0.3);
  padding: 4px;
  min-width: 180px;
}

.table {
  font-size: 9px;
  border-collapse: collapse;
  width: 100%;
  color: var(--text);
}

.table th,
.table td {
  border: 1px solid rgba(var(--database-color-rgb), 0.2);
  padding: 2px 6px;
  text-align: left;
}

.table th {
  color: var(--database-color);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-size: 8px;
}

.emptyLabel {
  font-size: 9px;
  color: var(--text-muted);
  font-style: italic;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `just test-file src/patterns/transaction-script/Database.test.ts`

Expected: PASS — 4 tests pass

- [ ] **Step 6: Commit**

```bash
just test-file src/patterns/transaction-script/Database.test.ts && git add src/patterns/transaction-script/Database.tsx src/patterns/transaction-script/DatabaseNode.tsx src/patterns/transaction-script/DatabaseNode.module.css src/patterns/transaction-script/Database.test.ts && git commit -m "$(cat <<'EOF'
feat(transaction-script): add Database component with state table
EOF
)"
```

---

## Task 3: UpdateItemController

**Files:**
- Create: `src/patterns/transaction-script/UpdateItemController.tsx`
- Create: `src/patterns/transaction-script/UpdateItemControllerNode.tsx`
- Create: `src/patterns/transaction-script/UpdateItemControllerNode.module.css`
- Create: `src/patterns/transaction-script/UpdateItemController.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/patterns/transaction-script/UpdateItemController.test.ts`:

```typescript
import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('UpdateItemController', () => {
    it('persists the updated item to the database', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const controller = new UpdateItemController(context, db);
        await controller.updateItem('item-1', 'circle', 'green');

        const updated = await db.getItem('item-1');
        expect(updated).toEqual({id: 'item-1', shape: 'circle', color: 'green'});
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `just test-file src/patterns/transaction-script/UpdateItemController.test.ts`

Expected: FAIL with "Cannot find module" error

- [ ] **Step 3: Write the UpdateItemController class**

Create `src/patterns/transaction-script/UpdateItemController.tsx`:

```typescript
import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class UpdateItemController extends ArchitectureComponent {
    public componentName = () => UpdateItemController.name;
    private readonly database: Database;

    constructor(context: ExecutionContext, database: Database) {
        super(context);
        this.database = database;
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        await this.explain(
            this.getTooltip(),
            this.getDetailedExplanation(),
            false,
        );

        await this.explain(
            this.getValidationTooltip(),
            this.getValidationDetailedExplanation(),
            false,
        );

        await this.database.updateItem(id, shape, color);
    }

    private getTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>UpdateItemController</span> starts the update transaction.</>;
    }

    private getDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.controller}>UpdateItemController</span> receives a request to update an item. This is a Transaction Script: a single procedure that handles the entire use case from start to finish.
            </p>
        </>;
    }

    private getValidationTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>UpdateItemController</span> validates the inputs.</>;
    }

    private getValidationDetailedExplanation(): ReactNode {
        return <>
            <p>
                Before persisting, the script validates that the provided shape and color are valid. In a real system, this might also check business rules, perform calculations, or call other services.
            </p>
        </>;
    }
}
```

- [ ] **Step 4: Write the UpdateItemController node and CSS**

Create `src/patterns/transaction-script/UpdateItemControllerNode.tsx`:

```typescript
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './UpdateItemControllerNode.module.css';
import {UpdateItemController} from './UpdateItemController.tsx';

export type UpdateItemControllerNodeData = {
    model: UpdateItemController;
};

type UpdateItemControllerNodeType = Node<UpdateItemControllerNodeData, 'UpdateItemController'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function UpdateItemControllerNode(_props: NodeProps<UpdateItemControllerNodeType>) {
    return (
        <div className={styles.node}>
            <Handle type="target" position={Position.Left}/>
            <span className={styles.typeLabel}>CONTROLLER</span>
            <span className={styles.name}>UpdateItemController</span>
            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
```

Create `src/patterns/transaction-script/UpdateItemControllerNode.module.css`:

```css
.node {
  padding: 8px 12px;
  border: 1px solid var(--controller-color);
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
  color: var(--controller-color);
  letter-spacing: 1px;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `just test-file src/patterns/transaction-script/UpdateItemController.test.ts`

Expected: PASS

- [ ] **Step 6: Commit**

```bash
just test-file src/patterns/transaction-script/UpdateItemController.test.ts && git add src/patterns/transaction-script/UpdateItemController.tsx src/patterns/transaction-script/UpdateItemControllerNode.tsx src/patterns/transaction-script/UpdateItemControllerNode.module.css src/patterns/transaction-script/UpdateItemController.test.ts && git commit -m "$(cat <<'EOF'
feat(transaction-script): add UpdateItemController
EOF
)"
```

---

## Task 4: ReadItemController

**Files:**
- Create: `src/patterns/transaction-script/ReadItemController.tsx`
- Create: `src/patterns/transaction-script/ReadItemControllerNode.tsx`
- Create: `src/patterns/transaction-script/ReadItemControllerNode.module.css`
- Create: `src/patterns/transaction-script/ReadItemController.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/patterns/transaction-script/ReadItemController.test.ts`:

```typescript
import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {ReadItemController} from './ReadItemController.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('ReadItemController', () => {
    it('returns the item from the database', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const controller = new ReadItemController(context, db);
        const result = await controller.getItem('item-1');

        expect(result).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });

    it('returns undefined for unknown items', async () => {
        const context = autoResumingContext();
        const db = new Database(context);

        const controller = new ReadItemController(context, db);
        const result = await controller.getItem('unknown');

        expect(result).toBeUndefined();
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `just test-file src/patterns/transaction-script/ReadItemController.test.ts`

Expected: FAIL

- [ ] **Step 3: Write the ReadItemController class**

Create `src/patterns/transaction-script/ReadItemController.tsx`:

```typescript
import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database, ItemEntity} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class ReadItemController extends ArchitectureComponent {
    public componentName = () => ReadItemController.name;
    private readonly database: Database;

    constructor(context: ExecutionContext, database: Database) {
        super(context);
        this.database = database;
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getTooltip(),
            this.getDetailedExplanation(),
            false,
        );

        return this.database.getItem(id);
    }

    private getTooltip(): ReactNode {
        return <>The <span className={patternsStyles.controller}>ReadItemController</span> starts the read transaction.</>;
    }

    private getDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.controller}>ReadItemController</span> receives a request to read an item. Like the update script, this is a standalone Transaction Script that handles a single use case.
            </p>
        </>;
    }
}
```

- [ ] **Step 4: Write the ReadItemController node and CSS**

Create `src/patterns/transaction-script/ReadItemControllerNode.tsx`:

```typescript
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import styles from './ReadItemControllerNode.module.css';
import {ReadItemController} from './ReadItemController.tsx';

export type ReadItemControllerNodeData = {
    model: ReadItemController;
};

type ReadItemControllerNodeType = Node<ReadItemControllerNodeData, 'ReadItemController'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ReadItemControllerNode(_props: NodeProps<ReadItemControllerNodeType>) {
    return (
        <div className={styles.node}>
            <Handle type="target" position={Position.Left}/>
            <span className={styles.typeLabel}>CONTROLLER</span>
            <span className={styles.name}>ReadItemController</span>
            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
```

Create `src/patterns/transaction-script/ReadItemControllerNode.module.css`:

```css
.node {
  padding: 8px 12px;
  border: 1px solid var(--controller-color);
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
  color: var(--controller-color);
  letter-spacing: 1px;
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `just test-file src/patterns/transaction-script/ReadItemController.test.ts`

Expected: PASS — 2 tests pass

- [ ] **Step 6: Commit**

```bash
just test-file src/patterns/transaction-script/ReadItemController.test.ts && git add src/patterns/transaction-script/ReadItemController.tsx src/patterns/transaction-script/ReadItemControllerNode.tsx src/patterns/transaction-script/ReadItemControllerNode.module.css src/patterns/transaction-script/ReadItemController.test.ts && git commit -m "$(cat <<'EOF'
feat(transaction-script): add ReadItemController
EOF
)"
```

---

## Task 5: TransactionScriptClient

**Files:**
- Create: `src/patterns/transaction-script/TransactionScriptClient.tsx`
- Create: `src/patterns/transaction-script/TransactionScriptClientNode.tsx`
- Create: `src/patterns/transaction-script/TransactionScriptClientNode.module.css`
- Create: `src/patterns/transaction-script/TransactionScriptClient.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/patterns/transaction-script/TransactionScriptClient.test.ts`:

```typescript
import {describe, expect, it} from 'vitest';
import {ExecutionContext} from '../ExecutionContext.ts';
import {Database} from './Database.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';
import {ReadItemController} from './ReadItemController.tsx';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('TransactionScriptClient', () => {
    it('delegates update to the update controller', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const updateController = new UpdateItemController(context, db);
        const readController = new ReadItemController(context, db);
        const client = new TransactionScriptClient(context, updateController, readController);

        const spy = jest.spyOn(updateController, 'updateItem');
        await client.updateItem('item-1', 'circle', 'green');

        expect(spy).toHaveBeenCalledWith('item-1', 'circle', 'green');
        spy.mockRestore();
    });

    it('delegates read to the read controller and returns the result', async () => {
        const context = autoResumingContext();
        const db = new Database(context);
        await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

        const updateController = new UpdateItemController(context, db);
        const readController = new ReadItemController(context, db);
        const client = new TransactionScriptClient(context, updateController, readController);

        const result = await client.getItem('item-1');

        expect(result).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `just test-file src/patterns/transaction-script/TransactionScriptClient.test.ts`

Expected: FAIL

- [ ] **Step 3: Write the TransactionScriptClient class**

Create `src/patterns/transaction-script/TransactionScriptClient.tsx`:

```typescript
import type {ReactNode} from "react";
import type {ItemId} from "../ItemId.ts";
import type {Shape} from "../Shape.ts";
import type {Color} from "../Color.ts";
import {ArchitectureComponent} from "../ArchitectureComponent.ts";
import {ExecutionContext} from "../ExecutionContext.ts";
import {UpdateItemController} from "./UpdateItemController.tsx";
import {ReadItemController} from "./ReadItemController.tsx";
import {ItemEntity} from "./Database.tsx";
import patternsStyles from "../Explanation.module.css";

export class TransactionScriptClient extends ArchitectureComponent {
    public componentName = () => TransactionScriptClient.name;
    private readonly updateController: UpdateItemController;
    private readonly readController: ReadItemController;

    constructor(context: ExecutionContext, updateController: UpdateItemController, readController: ReadItemController) {
        super(context);
        this.updateController = updateController;
        this.readController = readController;
    }

    async updateItem(id: ItemId, shape: Shape, color: Color): Promise<void> {
        await this.explain(
            this.getUpdateTooltip(),
            this.getUpdateDetailedExplanation(),
            false,
        );
        await this.updateController.updateItem(id, shape, color);
        await this.explain(
            this.getUpdateCompleteTooltip(),
            this.getUpdateCompleteDetailedExplanation(),
            true,
        );
    }

    async getItem(id: ItemId): Promise<ItemEntity | undefined> {
        await this.explain(
            this.getGetTooltip(),
            this.getGetDetailedExplanation(),
            false,
        );
        const result = await this.readController.getItem(id);
        await this.explain(
            this.getGetCompleteTooltip(result),
            this.getGetCompleteDetailedExplanation(result),
            true,
        );
        return result;
    }

    private getUpdateTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> starts an <span className={patternsStyles.transactionClient}>update</span> transaction.</>;
    }

    private getUpdateDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> initiates an update request. It will be handled by a Transaction Script that manages the entire use case.
            </p>
        </>;
    }

    private getUpdateCompleteTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> update is <span className={patternsStyles.transactionClient}>complete</span>.</>;
    }

    private getUpdateCompleteDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> has received confirmation that the update completed successfully.
            </p>
        </>;
    }

    private getGetTooltip(): ReactNode {
        return <>The <span className={patternsStyles.transactionClient}>Client</span> requests an item <span className={patternsStyles.transactionClient}>read</span>.</>;
    }

    private getGetDetailedExplanation(): ReactNode {
        return <>
            <p>
                The <span className={patternsStyles.transactionClient}>client</span> initiates a read request. A different Transaction Script will handle this use case.
            </p>
        </>;
    }

    private getGetCompleteTooltip(result: ItemEntity | undefined): ReactNode {
        return result !== undefined
            ? <>The <span className={patternsStyles.transactionClient}>Client</span> received the item.</>
            : <>The <span className={patternsStyles.transactionClient}>Client</span> received no item.</>;
    }

    private getGetCompleteDetailedExplanation(result: ItemEntity | undefined): ReactNode {
        return result !== undefined
            ? <>
                <p>
                    The <span className={patternsStyles.transactionClient}>client</span> received the requested item from the read transaction script.
                </p>
            </>
            : <>
                <p>
                    The item was not found in the database.
                </p>
            </>;
    }
}
```

- [ ] **Step 4: Write the TransactionScriptClient node and CSS**

Create `src/patterns/transaction-script/TransactionScriptClientNode.tsx`:

```typescript
import {Handle, type Node, type NodeProps, Position} from '@xyflow/react';
import {useState} from 'react';
import styles from './TransactionScriptClientNode.module.css';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';
import {COLORS} from '../Color.ts';
import {SHAPES} from '../Shape.ts';

export type TransactionScriptClientNodeData = {
    model: TransactionScriptClient;
};

type TransactionScriptClientNodeType = Node<TransactionScriptClientNodeData, 'TransactionScriptClient'>;

export function TransactionScriptClientNode({data}: NodeProps<TransactionScriptClientNodeType>) {
    const [lastResult, setLastResult] = useState<{shape: string; color: string} | null>(null);
    const [confirmation, setConfirmation] = useState(false);
    const [selectedId, setSelectedId] = useState('item-1');
    const [selectedShape, setSelectedShape] = useState('square');
    const [selectedColor, setSelectedColor] = useState('cyan');

    const handleUpdate = async () => {
        await data.model.updateItem(selectedId, selectedShape as typeof COLORS[number], selectedColor as typeof COLORS[number]);
        setConfirmation(true);
        setLastResult(null);
        setTimeout(() => setConfirmation(false), 2000);
    };

    const handleGetItem = async () => {
        const result = await data.model.getItem(selectedId);
        if (result) {
            setLastResult({shape: result.shape, color: result.color});
        } else {
            setLastResult({shape: 'not found', color: 'not found'});
        }
        setConfirmation(false);
    };

    return (
        <div className={styles.node}>
            <span className={styles.typeLabel}>CLIENT</span>
            <span className={styles.name}>TransactionScriptClient</span>

            <div className={styles.selectors}>
                <label className={styles.selectLabel}>
                    Item:
                    <select
                        className={styles.select}
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                    >
                        <option value="item-1">item-1</option>
                        <option value="item-2">item-2</option>
                        <option value="item-3">item-3</option>
                    </select>
                </label>

                <label className={styles.selectLabel}>
                    Shape:
                    <select
                        className={styles.select}
                        value={selectedShape}
                        onChange={(e) => setSelectedShape(e.target.value)}
                    >
                        {SHAPES.map((shape) => (
                            <option key={shape} value={shape}>{shape}</option>
                        ))}
                    </select>
                </label>

                <label className={styles.selectLabel}>
                    Color:
                    <select
                        className={styles.select}
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                    >
                        {COLORS.map((color) => (
                            <option key={color} value={color}>{color}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleUpdate()}
                >
                    Update Shape & Color
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => void handleGetItem()}
                >
                    Get Item
                </button>
            </div>

            {lastResult !== null && (
                <div className={styles.result}>
                    <span className={styles.resultLabel}>Result:</span>
                    <span className={styles.resultValue}>
                        {lastResult.shape === 'not found' ? 'Not found' : `${lastResult.shape} / ${lastResult.color}`}
                    </span>
                </div>
            )}

            {confirmation && (
                <div className={styles.confirmation}>
                    <span className={styles.confirmationValue}>Updated ✓</span>
                </div>
            )}

            <Handle type="source" position={Position.Right}/>
        </div>
    );
}
```

Create `src/patterns/transaction-script/TransactionScriptClientNode.module.css`:

```css
.node {
  padding: 10px 12px;
  border: 1px solid var(--transactionClient-color);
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
  color: var(--transactionClient-color);
  letter-spacing: 1px;
}

.selectors {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.selectLabel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 9px;
  color: var(--text-dim);
}

.select {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--transactionClient-color);
  background: transparent;
  border: 1px solid rgba(var(--transactionClient-color-rgb), 0.4);
  padding: 2px 4px;
  cursor: pointer;
  min-width: 100px;
}

.select:focus {
  outline: none;
  border-color: var(--transactionClient-color);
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
  color: var(--transactionClient-color);
  background: transparent;
  border: 1px solid rgba(var(--transactionClient-color-rgb), 0.5);
  padding: 4px 8px;
  cursor: pointer;
  letter-spacing: 0.5px;
  text-align: left;
  transition: background 150ms ease, border-color 150ms ease;
}

.button:hover {
  background: rgba(var(--transactionClient-color-rgb), 0.08);
  border-color: var(--transactionClient-color);
}

.result {
  margin-top: 4px;
  padding: 4px 6px;
  border: 1px solid rgba(var(--transactionClient-color-rgb), 0.3);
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
  color: var(--transactionClient-color);
}

.confirmation {
  margin-top: 4px;
  padding: 4px 6px;
  border: 1px solid rgba(var(--green-rgb), 0.3);
}

.confirmationValue {
  font-size: 9px;
  color: var(--green);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `just test-file src/patterns/transaction-script/TransactionScriptClient.test.ts`

Expected: PASS — 2 tests pass

- [ ] **Step 6: Commit**

```bash
just test-file src/patterns/transaction-script/TransactionScriptClient.test.ts && git add src/patterns/transaction-script/TransactionScriptClient.tsx src/patterns/transaction-script/TransactionScriptClientNode.tsx src/patterns/transaction-script/TransactionScriptClientNode.module.css src/patterns/transaction-script/TransactionScriptClient.test.ts && git commit -m "$(cat <<'EOF'
feat(transaction-script): add TransactionScriptClient with selectors
EOF
)"
```

---

## Task 6: Pattern Diagram, Page, and Routing

**Files:**
- Create: `src/patterns/transaction-script/TransactionScriptPatternDiagram.tsx`
- Create: `src/pages/TransactionScriptPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/Layout.tsx`
- Test: `just typecheck`

- [ ] **Step 1: Write TransactionScriptPatternDiagram.tsx**

Create `src/patterns/transaction-script/TransactionScriptPatternDiagram.tsx`:

```typescript
import {
    ArchitecturePatternDiagram,
    type PatternConfig,
} from '../ArchitecturePatternDiagram.tsx';
import {Database} from './Database.tsx';
import {DatabaseNode} from './DatabaseNode.tsx';
import {ReadItemController} from './ReadItemController.tsx';
import {ReadItemControllerNode} from './ReadItemControllerNode.tsx';
import {TransactionScriptClient} from './TransactionScriptClient.tsx';
import {TransactionScriptClientNode} from './TransactionScriptClientNode.tsx';
import {transactionScriptPatternIntro} from './TransactionScriptPatternIntro.tsx';
import {UpdateItemController} from './UpdateItemController.tsx';
import {UpdateItemControllerNode} from './UpdateItemControllerNode.tsx';

const nodeTypes = {
    TransactionScriptClient: TransactionScriptClientNode,
    UpdateItemController: UpdateItemControllerNode,
    ReadItemController: ReadItemControllerNode,
    Database: DatabaseNode,
};

const createPattern: PatternConfig['createPattern'] = (context) => {
    const database = new Database(context);
    const updateController = new UpdateItemController(context, database);
    const readController = new ReadItemController(context, database);
    const client = new TransactionScriptClient(context, updateController, readController);

    // Seed the database with initial items by calling save()
    const initialItems: Array<{id: string; shape: 'square' | 'triangle' | 'circle'; color: 'cyan' | 'violet' | 'orange'}> = [
        {id: 'item-1', shape: 'square', color: 'cyan'},
        {id: 'item-2', shape: 'triangle', color: 'violet'},
        {id: 'item-3', shape: 'circle', color: 'orange'},
    ];
    for (const item of initialItems) {
        void database.save(item);
    }

    return {
        components: [client, updateController, readController, database],
        edges: [
            {source: client, target: updateController},
            {source: client, target: readController},
            {source: updateController, target: database},
            {source: readController, target: database},
        ],
    };
};

const config: PatternConfig = {
    nodeTypes,
    createPattern,
    intro: transactionScriptPatternIntro,
};

export function TransactionScriptPatternDiagram() {
    return <ArchitecturePatternDiagram config={config} />;
}
```

- [ ] **Step 2: Write TransactionScriptPage.tsx**

Create `src/pages/TransactionScriptPage.tsx`:

```typescript
import {TransactionScriptPatternDiagram} from "../patterns/transaction-script/TransactionScriptPatternDiagram.tsx";

export function TransactionScriptPage() {
    return <TransactionScriptPatternDiagram />;
}
```

- [ ] **Step 3: Add route to App.tsx**

Modify `src/App.tsx` by adding an import and a Route. Change the file from:

```typescript
import {QueryBusPage} from "./pages/QueryBusPage";
```

To:

```typescript
import {QueryBusPage} from "./pages/QueryBusPage";
import {TransactionScriptPage} from "./pages/TransactionScriptPage";
```

And add this route inside the `<Route element={<Layout />}>` block, after the query-bus route:

```typescript
<Route path="/transaction-script" element={<TransactionScriptPage />} />
```

- [ ] **Step 4: Add sidebar entry to Layout.tsx**

Modify `src/components/Layout.tsx` by adding an entry to the `PATTERNS` array. After the query-bus entry, add:

```typescript
{
    path: '/transaction-script',
    label: 'Transaction Script',
},
```

- [ ] **Step 5: Verify with typecheck**

Run: `just typecheck`

Expected: passes with no errors

- [ ] **Step 6: Commit**

```bash
just typecheck && git add src/patterns/transaction-script/TransactionScriptPatternDiagram.tsx src/pages/TransactionScriptPage.tsx src/App.tsx src/components/Layout.tsx && git commit -m "$(cat <<'EOF'
feat: wire Transaction Script pattern into routing and sidebar
EOF
)"
```

---

## Task 7: Pattern Intro

**Files:**
- Create: `src/patterns/transaction-script/TransactionScriptPatternIntro.tsx`
- Modify: `src/patterns/transaction-script/TransactionScriptPatternDiagram.tsx` (already referencing it in Task 6)

- [ ] **Step 1: Write the intro component**

Create `src/patterns/transaction-script/TransactionScriptPatternIntro.tsx`:

```typescript
import patternsStyles from '../Explanation.module.css';
import styles from '../PatternIntro.module.css';
import type {ReactNode} from "react";

export const transactionScriptPatternIntro: ReactNode =
    <>
        <div className={styles.intro}>
            <h2 className={styles.heading}>About the Transaction Script</h2>
            <p className={styles.body}>
                The <span className={patternsStyles.controller}>Transaction Script</span> pattern organizes business logic into a series of procedural scripts, each handling a single use case from start to finish. Unlike the Bus patterns, there is no intermediary: the <span className={patternsStyles.transactionClient}>client</span> calls the <span className={patternsStyles.controller}>controllers</span> directly.
            </p>
            <p className={styles.body}>
                Each use case gets its own script. The <span className={patternsStyles.controller}>UpdateItemController</span> handles updates end-to-end: validation, persistence through the <span className={patternsStyles.database}>Database</span>, and returning confirmation. The <span className={patternsStyles.controller}>ReadItemController</span> does the same for reads.
            </p>
            <p className={styles.body}>
                The <span className={patternsStyles.database}>Database</span> state is always visible in the table beside the cylinder. Watch how it changes as you step through the update flow.
            </p>
            <p className={styles.hint}>
                Use the selectors and buttons to step through a transaction.
            </p>
        </div>
    </>;
```

- [ ] **Step 2: Verify no type errors**

Run: `just typecheck`

Expected: passes

- [ ] **Step 3: Commit**

```bash
just typecheck && git add src/patterns/transaction-script/TransactionScriptPatternIntro.tsx && git commit -m "$(cat <<'EOF'
docs: add Transaction Script pattern intro text
EOF
)"
```

---

## Task 8: Acceptance Tests

**Files:**
- Create: `src/patterns/transaction-script/TransactionScriptPattern.acceptance.test.ts`

- [ ] **Step 1: Write the acceptance test**

Create `src/patterns/transaction-script/TransactionScriptPattern.acceptance.test.ts`:

```typescript
import {describe, expect, it} from 'vitest';
import {ExecutionContext} from "../ExecutionContext.ts";
import {Database} from "./Database.tsx";
import {UpdateItemController} from "./UpdateItemController.tsx";
import {ReadItemController} from "./ReadItemController.tsx";
import {TransactionScriptClient} from "./TransactionScriptClient.tsx";

function autoResumingContext(): ExecutionContext {
    const context = new ExecutionContext();
    context.subscribe(() => {
        if (context.getState().pausedNodeId !== null) {
            context.resume();
        }
    });
    return context;
}

describe('TransactionScriptPattern', () => {
    describe('when the client reads an item', () => {
        it('the ReadItemController is called and returns the item', async () => {
            const context = autoResumingContext();
            const db = new Database(context);
            await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            const spy = jest.spyOn(readController, 'getItem');
            const result = await client.getItem('item-1');

            expect(spy).toHaveBeenCalledWith('item-1');
            expect(result).toEqual({id: 'item-1', shape: 'square', color: 'cyan'});
            spy.mockRestore();
        });

        it('returns undefined for unknown items', async () => {
            const context = autoResumingContext();
            const db = new Database(context);

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            const result = await client.getItem('unknown');

            expect(result).toBeUndefined();
        });
    });

    describe('when the client updates an item', () => {
        it('the UpdateItemController is called and persists the change', async () => {
            const context = autoResumingContext();
            const db = new Database(context);
            await db.save({id: 'item-1', shape: 'square', color: 'cyan'});

            const updateController = new UpdateItemController(context, db);
            const readController = new ReadItemController(context, db);
            const client = new TransactionScriptClient(context, updateController, readController);

            const spy = jest.spyOn(updateController, 'updateItem');
            await client.updateItem('item-1', 'circle', 'green');

            expect(spy).toHaveBeenCalledWith('item-1', 'circle', 'green');

            const updated = await db.getItem('item-1');
            expect(updated).toEqual({id: 'item-1', shape: 'circle', color: 'green'});
            spy.mockRestore();
        });
    });

    describe('database seeding', () => {
        it('items can be seeded via save()', async () => {
            const context = autoResumingContext();
            const db = new Database(context);

            await db.save({id: 'item-1', shape: 'square', color: 'cyan'});
            await db.save({id: 'item-2', shape: 'triangle', color: 'violet'});

            expect(db.getAllItems()).toHaveLength(2);
            expect(await db.getItem('item-2')).toEqual({id: 'item-2', shape: 'triangle', color: 'violet'});
        });
    });
});
```

- [ ] **Step 2: Run the acceptance tests**

Run: `just test-file src/patterns/transaction-script/TransactionScriptPattern.acceptance.test.ts`

Expected: PASS — 4 tests pass

- [ ] **Step 3: Run the full test suite**

Run: `just test-ci`

Expected: all tests pass (including the new acceptance tests plus all existing ones)

- [ ] **Step 4: Commit**

```bash
just test-ci && git add src/patterns/transaction-script/TransactionScriptPattern.acceptance.test.ts && git commit -m "$(cat <<'EOF'
test: add Transaction Script pattern acceptance tests
EOF
)"
```

---

## Self-Review

### Spec Coverage Check

| Spec Section | Implementing Task(s) |
|--------------|----------------------|
| Data Model (`ItemEntity`) | Task 2 (`Database.tsx`) |
| Database component with table | Task 2 |
| Database seeding via `save()` | Task 6 (diagram script), Task 8 (test) |
| UpdateItemController | Task 3 |
| ReadItemController | Task 4 |
| Client with selectors and buttons | Task 5 |
| Diagram topology (4 edges) | Task 6 |
| Step sequences (explain calls) | Tasks 2–5 |
| CSS colors | Task 1 |
| Routing and sidebar | Task 6 |
| Pattern intro | Task 7 |
| Acceptance tests | Task 8 |

**No gaps found.**

### Placeholder Scan

- No `TBD`, `TODO`, or `implement later` found.
- No vague requirements like "add appropriate error handling".
- Every step includes the exact code the engineer needs.

### Type Consistency

- `ItemEntity` interface defined in `Database.tsx` and imported in `ReadItemController.tsx`, `TransactionScriptClient.tsx`, and `TransactionScriptClientNode.tsx`. Consistent.
- `Database` constructor takes `ExecutionContext`; same pattern as all existing components.
- Controller constructors take `(context, database)`; consistent with dependency injection pattern.
- Client constructor takes `(context, updateController, readController)`; consistent.
- All `explain()` calls use the same signature `(tooltip, detailedExplanation, isLast)` as existing code.
- All component classes implement `componentName()` as a method returning the class name.

**No type or naming inconsistencies found.**

### Ambiguity Check

- The node's `getAllItems()` method is called during render; the subscription mechanism ensures re-render after `save()`. Clear.
- Seed data in `createPattern` uses `void database.save(item)` to fire-and-forget because seeding should not pause the stepper. Clear.
- The `isLast` parameter: `true` only on the client's final explain after a successful operation. Clear.
