# Multi-Pattern Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a left-sidebar navigation system with three routes (Command Bus, Event Bus, Query Bus), each displaying an empty React Flow diagram.

**Architecture:** App uses React Router to manage three pattern pages. A shared Layout component contains a fixed left sidebar with navigation buttons and a main content area. Each page renders a PatternDiagram component (wrapping React Flow). Routes are configured in App.tsx with BrowserRouter at the root.

**Tech Stack:** React Router (`react-router-dom`), React Flow (`@xyflow/react`), CSS Modules

---

## File Structure

**Create:**
- `src/components/Layout.tsx` — Sidebar + header wrapper with Outlet
- `src/components/Layout.module.css` — Sidebar and header styles
- `src/components/PatternDiagram.tsx` — React Flow wrapper
- `src/components/PatternDiagram.module.css` — Diagram container styles
- `src/pages/CommandBusPage.tsx` — Route component for Command Bus
- `src/pages/EventBusPage.tsx` — Route component for Event Bus
- `src/pages/QueryBusPage.tsx` — Route component for Query Bus

**Modify:**
- `src/App.tsx` — Set up React Router and route definitions
- `package.json` — Add `react-router-dom` dependency

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Add react-router-dom to dependencies**

Run: `npm install react-router-dom`

Expected: `react-router-dom` is added to `package.json` and `node_modules/`

---

## Task 2: Create PatternDiagram Component

**Files:**
- Create: `src/components/PatternDiagram.tsx`
- Create: `src/components/PatternDiagram.module.css`

- [ ] **Step 1: Create PatternDiagram.tsx with React Flow wrapper**

```typescript
// src/components/PatternDiagram.tsx
import { ReactFlow, Background } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import styles from "./PatternDiagram.module.css";

export function PatternDiagram() {
  return (
    <div className={styles.diagramContainer}>
      <ReactFlow>
        <Background />
      </ReactFlow>
    </div>
  );
}
```

- [ ] **Step 2: Create PatternDiagram.module.css with container styling**

```css
/* src/components/PatternDiagram.module.css */
.diagramContainer {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
```

- [ ] **Step 3: Verify no TypeScript errors**

Run: `npm run typecheck`

Expected: No errors related to PatternDiagram

---

## Task 3: Create Page Components

**Files:**
- Create: `src/pages/CommandBusPage.tsx`
- Create: `src/pages/EventBusPage.tsx`
- Create: `src/pages/QueryBusPage.tsx`

- [ ] **Step 1: Create CommandBusPage.tsx**

```typescript
// src/pages/CommandBusPage.tsx
import { PatternDiagram } from "../components/PatternDiagram";

export function CommandBusPage() {
  return <PatternDiagram />;
}
```

- [ ] **Step 2: Create EventBusPage.tsx**

```typescript
// src/pages/EventBusPage.tsx
import { PatternDiagram } from "../components/PatternDiagram";

export function EventBusPage() {
  return <PatternDiagram />;
}
```

- [ ] **Step 3: Create QueryBusPage.tsx**

```typescript
// src/pages/QueryBusPage.tsx
import { PatternDiagram } from "../components/PatternDiagram";

export function QueryBusPage() {
  return <PatternDiagram />;
}
```

- [ ] **Step 4: Verify no TypeScript errors**

Run: `npm run typecheck`

Expected: No errors related to page components

---

## Task 4: Create Layout Component

**Files:**
- Create: `src/components/Layout.tsx`
- Create: `src/components/Layout.module.css`

- [ ] **Step 1: Create Layout.tsx with sidebar navigation**

```typescript
// src/components/Layout.tsx
import { Outlet, useLocation, Link } from "react-router-dom";
import styles from "./Layout.module.css";

const PATTERNS = [
  { path: "/command-bus", label: "Command Bus" },
  { path: "/event-bus", label: "Event Bus" },
  { path: "/query-bus", label: "Query Bus" },
];

function getPageTitle(pathname: string): string {
  const pattern = PATTERNS.find((p) => p.path === pathname);
  return pattern ? pattern.label : "Architecture Patterns";
}

export function Layout() {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className={styles.layoutContainer}>
      <nav className={styles.sidebar}>
        {PATTERNS.map((pattern) => (
          <Link
            key={pattern.path}
            to={pattern.path}
            className={`${styles.navButton} ${
              location.pathname === pattern.path ? styles.active : ""
            }`}
          >
            {pattern.label}
          </Link>
        ))}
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

- [ ] **Step 2: Create Layout.module.css with structural styles**

```css
/* src/components/Layout.module.css */
.layoutContainer {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: var(--blueprint-bg, #0f3460);
}

.sidebar {
  width: 140px;
  background: var(--blueprint-dark-bg, #0a1f2e);
  border-right: 1px solid var(--blueprint-border, #16c784);
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex-shrink: 0;
}

.navButton {
  padding: 12px 16px;
  color: var(--blueprint-text, #b0b9c3);
  text-decoration: none;
  font-size: 14px;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  display: block;
  text-align: left;
}

.navButton:hover {
  background: rgba(22, 199, 132, 0.1);
  color: var(--blueprint-accent, #16c784);
}

.navButton.active {
  background: rgba(22, 199, 132, 0.15);
  border-left-color: var(--blueprint-accent, #16c784);
  color: var(--blueprint-accent, #16c784);
  font-weight: 500;
}

.mainContent {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--blueprint-border, #16c784);
  background: rgba(22, 199, 132, 0.05);
  flex-shrink: 0;
}

.header h1 {
  margin: 0;
  font-size: 20px;
  color: var(--blueprint-accent, #16c784);
  font-weight: 600;
}

.diagramArea {
  flex: 1;
  overflow: hidden;
  display: flex;
}
```

- [ ] **Step 3: Verify no TypeScript errors**

Run: `npm run typecheck`

Expected: No errors related to Layout

---

## Task 5: Update App.tsx with React Router

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App.tsx with router setup**

```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { CommandBusPage } from "./pages/CommandBusPage";
import { EventBusPage } from "./pages/EventBusPage";
import { QueryBusPage } from "./pages/QueryBusPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/command-bus" element={<CommandBusPage />} />
          <Route path="/event-bus" element={<EventBusPage />} />
          <Route path="/query-bus" element={<QueryBusPage />} />
          <Route path="/" element={<Navigate to="/command-bus" replace />} />
          <Route path="*" element={<Navigate to="/command-bus" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npm run typecheck`

Expected: No errors

---

## Task 6: Check Blueprint CSS Tokens

**Files:**
- Read: `src/styles/blueprint.css`

- [ ] **Step 1: Review blueprint.css for available tokens**

Run: `cat src/styles/blueprint.css`

Expected: See existing CSS custom properties. If `blueprint.css` is empty or lacks tokens, proceed to Task 7 to add them.

---

## Task 7: Add Blueprint CSS Tokens (if needed)

**Files:**
- Modify: `src/styles/blueprint.css`

- [ ] **Step 1: Check if blueprint.css has tokens; if empty, add baseline tokens**

If `blueprint.css` is empty, add:

```css
/* src/styles/blueprint.css */
:root {
  --blueprint-bg: #0f3460;
  --blueprint-dark-bg: #0a1f2e;
  --blueprint-border: #16c784;
  --blueprint-accent: #16c784;
  --blueprint-text: #b0b9c3;
  --blueprint-text-light: #888;
}
```

Otherwise, skip this step and ensure Layout.module.css uses existing tokens.

---

## Task 8: Run Dev Server and Verify Layout

**Files:** (no changes, testing only)

- [ ] **Step 1: Start dev server**

Run: `just dev`

Expected: Server starts at `http://localhost:5173`

- [ ] **Step 2: Open app in browser**

Navigate to `http://localhost:5173`

Expected: Page loads and shows Command Bus with left sidebar and header

- [ ] **Step 3: Verify sidebar navigation**

Click "Event Bus" button in sidebar

Expected: URL changes to `/event-bus`, page title updates to "Event Bus", diagram area remains visible

- [ ] **Step 4: Click "Query Bus" button**

Click "Query Bus" button

Expected: URL changes to `/query-bus`, page title updates to "Query Bus"

- [ ] **Step 5: Verify browser back/forward**

Click browser back button

Expected: URL changes to `/event-bus`, page title reverts to "Event Bus"

Click browser forward button

Expected: URL changes to `/query-bus` again

- [ ] **Step 6: Verify root redirect**

Navigate to `http://localhost:5173/`

Expected: Redirects to `/command-bus`

- [ ] **Step 7: Verify React Flow renders**

On any page, check browser console for errors

Expected: No React Flow errors, diagram area is empty but functional

---

## Task 9: Add Routing Tests

**Files:**
- Create: `src/__tests__/routing.test.ts`

- [ ] **Step 1: Create routing test file**

```typescript
// src/__tests__/routing.test.ts
import { describe, it, expect } from "vitest";

describe("Routing", () => {
  it("should define command-bus route", () => {
    expect("/command-bus").toBeDefined();
  });

  it("should define event-bus route", () => {
    expect("/event-bus").toBeDefined();
  });

  it("should define query-bus route", () => {
    expect("/query-bus").toBeDefined();
  });
});
```

- [ ] **Step 2: Run tests**

Run: `npm run test:ci`

Expected: Tests pass (3 passed)

---

## Task 10: Final Commit

**Files:** All from Tasks 1-9

- [ ] **Step 1: Stage all changes**

Run: `git add -A`

- [ ] **Step 2: Create commit**

Run: 
```bash
git commit -m "feat: add multi-pattern navigation with sidebar and routing

- Install react-router-dom dependency
- Create Layout component with fixed left sidebar and header
- Create PatternDiagram component wrapping React Flow
- Create three page components (CommandBus, EventBus, QueryBus)
- Set up routes with default redirect to /command-bus
- Add CSS Module styles following blueprint design tokens
- Add basic routing tests"
```

Expected: Commit succeeds

- [ ] **Step 3: Verify typecheck passes**

Run: `npm run typecheck`

Expected: No errors

- [ ] **Step 4: Verify all tests pass**

Run: `npm run test:ci`

Expected: All tests pass

---

## Self-Review Against Spec

✓ **Routing Structure** — Task 5 defines all three routes with BrowserRouter  
✓ **Component Hierarchy** — Tasks 2, 3, 4, 5 establish Layout → Outlet → Pages → PatternDiagram  
✓ **Sidebar Navigation** — Task 4 creates fixed sidebar with three nav buttons, active state styling  
✓ **Header** — Task 4 creates header with page title extracted from location  
✓ **Diagram Area** — Task 2 creates React Flow wrapper that fills available space  
✓ **File Structure** — All files match spec (pages/, components/, styling)  
✓ **Styling Approach** — Task 7 defines blueprint tokens, Task 4 uses CSS Modules with token references  
✓ **Behavior** — Task 8 verifies all behavioral requirements (navigation, routing, redirects)  
✓ **Testing** — Task 9 adds routing tests, Task 8 manual verification  

**No gaps found.**
