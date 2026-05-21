# Futuristic Terminal Style — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the existing blueprint aesthetic with a futuristic terminal style — near-black backgrounds, six neon accent colors, JetBrains Mono typography, dot-grid canvas, and glowing ReactFlow nodes/edges.

**Architecture:** New token system in `blueprint.css`; two new ReactFlow custom components (`TerminalNode`, `TerminalEdge`) wired into `PatternDiagram`; `Layout` sidebar restyled with icon nav + per-pattern accent injection via `data-accent` attribute selectors in CSS Modules.

**Tech Stack:** React 19, @xyflow/react 12, CSS Modules, Vitest, JetBrains Mono (Google Fonts CDN)

---

## File Map

**Create:**
- `src/components/TerminalNode.tsx` — custom ReactFlow node with glow state
- `src/components/TerminalNode.module.css` — node styles with `data-accent` selectors
- `src/components/TerminalEdge.tsx` — custom ReactFlow edge (SVG, no CSS module)
- `src/__tests__/TerminalNode.test.ts` — tests for exported accent logic
- `src/__tests__/Layout.test.ts` — tests for pattern accent mapping

**Modify:**
- `src/styles/blueprint.css` — full token replacement (6 vars → 40+)
- `src/styles/reset.css` — add body font declaration
- `src/components/Layout.tsx` — logo mark, icon+label nav, per-pattern `data-accent`
- `src/components/Layout.module.css` — full sidebar and header restyle
- `src/components/PatternDiagram.tsx` — wire `TerminalNode`/`TerminalEdge`, remove `<Background />`, add demo nodes
- `src/components/PatternDiagram.module.css` — CSS dot-grid background

---

### Task 1: Design Tokens

**Files:**
- Modify: `src/styles/blueprint.css`
- Modify: `src/styles/reset.css`

- [ ] **Step 1: Replace blueprint.css**

```css
/* src/styles/blueprint.css */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');

:root {
  /* Backgrounds */
  --bg-base: #03080f;
  --bg-surface: #060b14;
  --bg-raised: #0a1020;
  --bg-hover: #111827;

  /* Cyan */
  --cyan: #22d3ee;
  --cyan-dim: #67e8f9;
  --cyan-muted: #0e7490;
  --cyan-ghost: rgba(34, 211, 238, 0.12);
  --cyan-rgb: 34, 211, 238;

  /* Violet */
  --violet: #a78bfa;
  --violet-dim: #c4b5fd;
  --violet-muted: #6d28d9;
  --violet-ghost: rgba(167, 139, 250, 0.12);
  --violet-rgb: 167, 139, 250;

  /* Orange */
  --orange: #fb923c;
  --orange-dim: #fdba74;
  --orange-muted: #c2410c;
  --orange-ghost: rgba(251, 146, 60, 0.12);
  --orange-rgb: 251, 146, 60;

  /* Green */
  --green: #22c55e;
  --green-dim: #86efac;
  --green-muted: #15803d;
  --green-ghost: rgba(34, 197, 94, 0.12);
  --green-rgb: 34, 197, 94;

  /* Blue */
  --blue: #3b82f6;
  --blue-dim: #93c5fd;
  --blue-muted: #1d4ed8;
  --blue-ghost: rgba(59, 130, 246, 0.12);
  --blue-rgb: 59, 130, 246;

  /* Yellow */
  --yellow: #eab308;
  --yellow-dim: #fde047;
  --yellow-muted: #a16207;
  --yellow-ghost: rgba(234, 179, 8, 0.12);
  --yellow-rgb: 234, 179, 8;

  /* Text */
  --text: #e2e8f0;
  --text-dim: #94a3b8;
  --text-muted: #475569;

  /* Borders */
  --border: rgba(34, 211, 238, 0.35);
  --border-dim: rgba(34, 211, 238, 0.12);

  /* Semantic */
  --error: #f43f5e;
  --warning: #fbbf24;
  --success: #22c55e;

  /* Typography */
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
```

- [ ] **Step 2: Update reset.css**

```css
/* src/styles/reset.css */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
button { font: inherit; }
body {
  font-family: var(--font-mono);
  background: var(--bg-base);
  color: var(--text);
}
```

- [ ] **Step 3: Verify**

```
just typecheck
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/styles/blueprint.css src/styles/reset.css
git commit -m "style: replace design tokens with futuristic terminal system"
```

---

### Task 2: TerminalNode component

**Files:**
- Create: `src/__tests__/TerminalNode.test.ts`
- Create: `src/components/TerminalNode.tsx`
- Create: `src/components/TerminalNode.module.css`

- [ ] **Step 1: Write the failing test**

```ts
// src/__tests__/TerminalNode.test.ts
import { describe, it, expect } from 'vitest';
import { ACCENT_NAMES, ACCENT_COLORS, isValidAccent } from '../components/TerminalNode';

describe('TerminalNode', () => {
  it('recognizes all valid accent names', () => {
    ACCENT_NAMES.forEach(name => {
      expect(isValidAccent(name)).toBe(true);
    });
  });

  it('rejects unknown accent names', () => {
    expect(isValidAccent('pink')).toBe(false);
    expect(isValidAccent('')).toBe(false);
  });

  it('has a hex color entry for every accent name', () => {
    ACCENT_NAMES.forEach(name => {
      expect(ACCENT_COLORS[name]).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```
just test-file src/__tests__/TerminalNode.test.ts
```

Expected: FAIL — `Cannot find module '../components/TerminalNode'`

- [ ] **Step 3: Create TerminalNode.tsx**

```tsx
// src/components/TerminalNode.tsx
import type { Node, NodeProps } from '@xyflow/react';
import styles from './TerminalNode.module.css';

export type AccentName = 'cyan' | 'violet' | 'orange' | 'green' | 'blue' | 'yellow';

export const ACCENT_NAMES: AccentName[] = [
  'cyan', 'violet', 'orange', 'green', 'blue', 'yellow',
];

export const ACCENT_COLORS: Record<AccentName, string> = {
  cyan: '#22d3ee',
  violet: '#a78bfa',
  orange: '#fb923c',
  green: '#22c55e',
  blue: '#3b82f6',
  yellow: '#eab308',
};

export function isValidAccent(value: string): value is AccentName {
  return ACCENT_NAMES.includes(value as AccentName);
}

export type TerminalNodeData = {
  typeLabel: string;
  name: string;
  accent: AccentName;
  active: boolean;
};

type TerminalNodeType = Node<TerminalNodeData, 'terminal'>;

export function TerminalNode({ data }: NodeProps<TerminalNodeType>) {
  const className = [styles.node, data.active ? styles.active : '']
    .filter(Boolean)
    .join(' ');
  return (
    <div className={className} data-accent={data.accent}>
      <span className={styles.typeLabel}>{data.typeLabel}</span>
      <span className={styles.name}>{data.name}</span>
    </div>
  );
}
```

- [ ] **Step 4: Create TerminalNode.module.css**

```css
/* src/components/TerminalNode.module.css */
.node {
  padding: 8px 12px;
  border: 1px solid var(--node-accent);
  background: transparent;
  font-family: var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 120px;
  transition: box-shadow 200ms ease, background 200ms ease;
}

.node.active {
  background: rgba(var(--node-accent-rgb), 0.03);
  box-shadow:
    0 0 10px rgba(var(--node-accent-rgb), 0.6),
    inset 0 0 8px rgba(var(--node-accent-rgb), 0.04);
}

.typeLabel {
  font-size: 8px;
  color: var(--text-muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.name {
  font-size: 10px;
  color: var(--node-accent);
  letter-spacing: 1px;
}

/* Inject accent CSS variables via data-accent attribute */
.node[data-accent="cyan"]   { --node-accent: var(--cyan);   --node-accent-rgb: var(--cyan-rgb); }
.node[data-accent="violet"] { --node-accent: var(--violet); --node-accent-rgb: var(--violet-rgb); }
.node[data-accent="orange"] { --node-accent: var(--orange); --node-accent-rgb: var(--orange-rgb); }
.node[data-accent="green"]  { --node-accent: var(--green);  --node-accent-rgb: var(--green-rgb); }
.node[data-accent="blue"]   { --node-accent: var(--blue);   --node-accent-rgb: var(--blue-rgb); }
.node[data-accent="yellow"] { --node-accent: var(--yellow); --node-accent-rgb: var(--yellow-rgb); }
```

- [ ] **Step 5: Run test to verify it passes**

```
just test-file src/__tests__/TerminalNode.test.ts
```

Expected: 3 tests passing.

- [ ] **Step 6: Typecheck**

```
just typecheck
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/components/TerminalNode.tsx src/components/TerminalNode.module.css src/__tests__/TerminalNode.test.ts
git commit -m "feat: add TerminalNode custom ReactFlow node component"
```

---

### Task 3: TerminalEdge component

**Files:**
- Create: `src/components/TerminalEdge.tsx`

- [ ] **Step 1: Create TerminalEdge.tsx**

```tsx
// src/components/TerminalEdge.tsx
import { getBezierPath, type EdgeProps, type Edge } from '@xyflow/react';
import { ACCENT_COLORS, type AccentName } from './TerminalNode';

export type TerminalEdgeData = {
  accent: AccentName;
  active: boolean;
};

type TerminalEdgeType = Edge<TerminalEdgeData, 'terminal'>;

export function TerminalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<TerminalEdgeType>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const active = data?.active ?? false;
  const color = ACCENT_COLORS[data?.accent ?? 'cyan'];
  const filterId = `glow-${id}`;

  return (
    <>
      {active && (
        <defs>
          <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <path
        d={edgePath}
        stroke={color}
        strokeWidth={active ? 1.5 : 1}
        strokeDasharray={active ? undefined : '5,4'}
        strokeOpacity={active ? 1 : 0.5}
        fill="none"
        filter={active ? `url(#${filterId})` : undefined}
      />
    </>
  );
}
```

- [ ] **Step 2: Typecheck**

```
just typecheck
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/TerminalEdge.tsx
git commit -m "feat: add TerminalEdge custom ReactFlow edge component"
```

---

### Task 4: PatternDiagram restyle

**Files:**
- Modify: `src/components/PatternDiagram.tsx`
- Modify: `src/components/PatternDiagram.module.css`

- [ ] **Step 1: Replace PatternDiagram.module.css**

The dot grid is a pure CSS `radial-gradient` — no SVG component needed.

```css
/* src/components/PatternDiagram.module.css */
.diagramContainer {
  width: 100%;
  height: 100%;
  background-color: var(--bg-base);
  background-image: radial-gradient(
    circle,
    rgba(34, 211, 238, 0.25) 0.5px,
    transparent 0.5px
  );
  background-size: 24px 24px;
}
```

- [ ] **Step 2: Replace PatternDiagram.tsx**

Removes `<Background />`, wires `nodeTypes` and `edgeTypes`, adds demo nodes so the styling is visible. Demo nodes will be replaced by actual pattern data in a future task.

```tsx
// src/components/PatternDiagram.tsx
import { ReactFlow, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { TerminalNode, type TerminalNodeData } from './TerminalNode';
import { TerminalEdge, type TerminalEdgeData } from './TerminalEdge';
import styles from './PatternDiagram.module.css';

const nodeTypes = { terminal: TerminalNode };
const edgeTypes = { terminal: TerminalEdge };

const DEMO_NODES: Node<TerminalNodeData>[] = [
  {
    id: 'client',
    type: 'terminal',
    position: { x: 60, y: 120 },
    data: { typeLabel: 'CLIENT', name: 'dispatch(cmd)', accent: 'cyan', active: true },
  },
  {
    id: 'bus',
    type: 'terminal',
    position: { x: 280, y: 120 },
    data: { typeLabel: 'COMMAND BUS', name: 'route(command)', accent: 'cyan', active: false },
  },
  {
    id: 'handler-a',
    type: 'terminal',
    position: { x: 500, y: 60 },
    data: { typeLabel: 'HANDLER', name: 'OrderHandler', accent: 'violet', active: false },
  },
  {
    id: 'handler-b',
    type: 'terminal',
    position: { x: 500, y: 200 },
    data: { typeLabel: 'HANDLER', name: 'PaymentHandler', accent: 'violet', active: false },
  },
];

const DEMO_EDGES: Edge<TerminalEdgeData>[] = [
  {
    id: 'e-client-bus',
    source: 'client',
    target: 'bus',
    type: 'terminal',
    data: { accent: 'cyan', active: true },
  },
  {
    id: 'e-bus-handler-a',
    source: 'bus',
    target: 'handler-a',
    type: 'terminal',
    data: { accent: 'violet', active: false },
  },
  {
    id: 'e-bus-handler-b',
    source: 'bus',
    target: 'handler-b',
    type: 'terminal',
    data: { accent: 'violet', active: false },
  },
];

export function PatternDiagram() {
  return (
    <div className={styles.diagramContainer}>
      <ReactFlow
        defaultNodes={DEMO_NODES}
        defaultEdges={DEMO_EDGES}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        panOnDrag
        zoomOnScroll
        proOptions={{ hideAttribution: true }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Run full check**

```
just check
```

Expected: typecheck + lint + tests all pass.

- [ ] **Step 4: Start dev server and visually verify**

```
just dev
```

Open http://localhost:5173. Verify:
- Near-black background with dot grid visible on the canvas
- Demo nodes rendered with cyan border (CLIENT, COMMAND BUS) and violet border (handlers)
- CLIENT node has visible glow; other nodes have border only
- Active edge (CLIENT → BUS) is solid; idle edges (BUS → handlers) are dashed

- [ ] **Step 5: Commit**

```bash
git add src/components/PatternDiagram.tsx src/components/PatternDiagram.module.css
git commit -m "feat: restyle PatternDiagram with dot grid and terminal node/edge types"
```

---

### Task 5: Layout restyle

**Files:**
- Create: `src/__tests__/Layout.test.ts`
- Modify: `src/components/Layout.tsx`
- Modify: `src/components/Layout.module.css`

- [ ] **Step 1: Write the failing test**

```ts
// src/__tests__/Layout.test.ts
import { describe, it, expect } from 'vitest';
import { PATTERN_ACCENTS } from '../components/Layout';

describe('Layout', () => {
  it('maps command-bus route to cyan', () => {
    expect(PATTERN_ACCENTS['/command-bus']).toBe('cyan');
  });

  it('maps event-bus route to blue', () => {
    expect(PATTERN_ACCENTS['/event-bus']).toBe('blue');
  });

  it('maps query-bus route to orange', () => {
    expect(PATTERN_ACCENTS['/query-bus']).toBe('orange');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```
just test-file src/__tests__/Layout.test.ts
```

Expected: FAIL — `PATTERN_ACCENTS is not exported from Layout`

- [ ] **Step 3: Replace Layout.tsx**

SVG icons use `stroke="currentColor"` / `fill="currentColor"` so the parent CSS class controls their color via `color: var(--nav-accent)`.

```tsx
// src/components/Layout.tsx
import { Outlet, useLocation, Link } from 'react-router-dom';
import styles from './Layout.module.css';

export const PATTERN_ACCENTS: Record<string, string> = {
  '/command-bus': 'cyan',
  '/event-bus': 'blue',
  '/query-bus': 'orange',
};

type PatternConfig = {
  path: string;
  label: string;
  shortLabel: string;
  accent: string;
  icon: React.ReactElement;
};

const PATTERNS: PatternConfig[] = [
  {
    path: '/command-bus',
    label: 'Command Bus',
    shortLabel: 'CMD',
    accent: 'cyan',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="1" y="4" width="14" height="8" stroke="currentColor" strokeWidth="1" />
        <line x1="5" y1="4" x2="5" y2="12" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
  {
    path: '/event-bus',
    label: 'Event Bus',
    shortLabel: 'EVT',
    accent: 'blue',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1" />
        <line x1="8" y1="3" x2="8" y2="13" stroke="currentColor" strokeWidth="1" />
        <line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
  {
    path: '/query-bus',
    label: 'Query Bus',
    shortLabel: 'QRY',
    accent: 'orange',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 12 L8 4 L14 12 Z" stroke="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
];

function getPageTitle(pathname: string): string {
  const pattern = PATTERNS.find((p) => p.path === pathname);
  return pattern ? pattern.label : 'Architecture Patterns';
}

function LogoMark() {
  return (
    <svg
      className={styles.logoMarkSvg}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="24" height="24" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <rect x="6" y="6" width="16" height="16" stroke="currentColor" strokeWidth="1" />
      <circle cx="14" cy="14" r="3" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function Layout() {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className={styles.layoutContainer}>
      <nav className={styles.sidebar}>
        <div className={styles.logoMark}>
          <LogoMark />
        </div>
        <ul className={styles.navList}>
          {PATTERNS.map((pattern) => {
            const isActive = location.pathname === pattern.path;
            return (
              <li key={pattern.path}>
                <Link
                  to={pattern.path}
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  data-accent={pattern.accent}
                >
                  <span className={styles.navIcon}>{pattern.icon}</span>
                  <span className={styles.navLabel}>{pattern.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={styles.versionTag}>v0.1</div>
      </nav>

      <div className={styles.mainContent}>
        <header className={styles.header}>
          <h1>{pageTitle}</h1>
        </header>
        <div className={styles.diagramArea}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Replace Layout.module.css**

```css
/* src/components/Layout.module.css */
.layoutContainer {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: var(--bg-base);
}

/* ── Sidebar ── */

.sidebar {
  width: 72px;
  background: var(--bg-surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.logoMark {
  padding: 14px 0;
  display: flex;
  justify-content: center;
  border-bottom: 1px solid var(--border-dim);
  color: var(--cyan);
}

.logoMarkSvg {
  color: inherit;
}

.navList {
  flex: 1;
  list-style: none;
  display: flex;
  flex-direction: column;
  padding: 12px 0;
  gap: 2px;
}

.navItem {
  position: relative;
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-decoration: none;
  color: var(--nav-accent);
  transition: background 150ms ease;
}

.navItem:hover {
  background: var(--bg-hover);
}

.navItem.active {
  background: rgba(var(--nav-accent-rgb), 0.08);
}

.navItem.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--nav-accent);
  box-shadow: 0 0 6px var(--nav-accent);
}

/* Inject per-pattern accent via data-accent */
.navItem[data-accent="cyan"]   { --nav-accent: var(--cyan);   --nav-accent-rgb: var(--cyan-rgb); }
.navItem[data-accent="blue"]   { --nav-accent: var(--blue);   --nav-accent-rgb: var(--blue-rgb); }
.navItem[data-accent="orange"] { --nav-accent: var(--orange); --nav-accent-rgb: var(--orange-rgb); }

.navIcon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.navLabel {
  font-size: 7px;
  letter-spacing: 1px;
  text-transform: uppercase;
  font-family: var(--font-mono);
}

.versionTag {
  padding: 10px 0;
  display: flex;
  justify-content: center;
  border-top: 1px solid var(--border-dim);
  font-size: 7px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  letter-spacing: 1px;
}

/* ── Header ── */

.mainContent {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  height: 36px;
  background: var(--bg-surface);
  border-bottom: 1px solid rgba(34, 211, 238, 0.20);
  display: flex;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
}

.header h1 {
  margin: 0;
  font-size: 11px;
  font-weight: 400;
  color: var(--text);
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: var(--font-mono);
}

.diagramArea {
  flex: 1;
  overflow: hidden;
  display: flex;
}
```

- [ ] **Step 5: Run test to verify it passes**

```
just test-file src/__tests__/Layout.test.ts
```

Expected: 3 tests passing.

- [ ] **Step 6: Run full check**

```
just check
```

Expected: typecheck + lint + all tests pass.

- [ ] **Step 7: Start dev server and visually verify**

```
just dev
```

Open http://localhost:5173. Verify:
- Sidebar is 72px, dark surface background, cyan right border
- Logo mark (nested squares + dot) visible at the top in cyan
- CMD nav item has cyan icon + label; EVT has blue; QRY has orange
- Active item shows glowing left bar + ghost background in its accent color
- Header shows pattern title only (e.g. "COMMAND BUS"), uppercase, no step counter
- Version tag `v0.1` visible at sidebar bottom

- [ ] **Step 8: Commit**

```bash
git add src/components/Layout.tsx src/components/Layout.module.css src/__tests__/Layout.test.ts
git commit -m "style: restyle Layout with futuristic terminal sidebar and header"
```
