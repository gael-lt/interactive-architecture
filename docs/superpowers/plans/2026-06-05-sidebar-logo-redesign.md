# Sidebar Logo Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic squares-and-dot logo with a connected-node mesh icon that animates to an "IA" monogram on hover, and replace the version tag with the project name in the sidebar.

**Architecture:** Pure SVG + CSS transitions inside the existing sidebar component. No animation libraries, no layout changes. The SVG uses grouped elements with CSS class-driven opacity transitions for the hover morph.

**Tech Stack:** React 19, CSS Modules, vitest, react-dom/server

---

## File Structure

| File | Responsibility |
|------|----------------|
| `src/components/Layout.tsx` | SVG logo mark, sidebar text, component tree |
| `src/components/Layout.module.css` | Hover keyframes, transition styles, text styles |
| `src/components/Layout.test.ts` | Assert SVG node/line counts and sidebar text content |

---

### Task 1: Write failing tests for LogoMark and sidebar text

**Files:**
- Create: `src/components/Layout.test.ts`
- Read: `src/components/Layout.tsx` (to confirm exports)

- [ ] **Step 1: Write the failing test**

```typescript
import {createElement} from 'react';
import {describe, expect, it} from 'vitest';
import {renderToString} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {LogoMark, Layout} from './Layout';

describe('LogoMark', () => {
  it('renders 7 circles (center + 6 outer nodes)', () => {
    const html = renderToString(createElement(LogoMark));
    expect((html.match(/<circle/g) || []).length).toBe(7);
  });

  it('renders 12 lines (6 spokes + 6 ring segments)', () => {
    const html = renderToString(createElement(LogoMark));
    expect((html.match(/<line/g) || []).length).toBe(12);
  });

  it('renders IA text', () => {
    const html = renderToString(createElement(LogoMark));
    expect(html).toContain('IA');
  });
});

describe('Layout sidebar', () => {
  it('displays project name below the logo', () => {
    const html = renderToString(
      createElement(MemoryRouter, {}, createElement(Layout))
    );
    expect(html).toContain('Interactive');
    expect(html).toContain('Architecture');
    expect(html).not.toContain('v0.1');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/components/Layout.test.ts`

Expected: FAIL — `LogoMark` and `Layout` have no `IA` text, no 7 circles, no project name, still contains `v0.1`.

- [ ] **Step 3: Commit test file**

```bash
git add src/components/Layout.test.ts
git commit -m "test: add failing tests for logo mark and sidebar text"
```

---

### Task 2: Replace LogoMark SVG with node-mesh icon

**Files:**
- Modify: `src/components/Layout.tsx:57-72`

- [ ] **Step 1: Replace the LogoMark function**

Replace the existing `LogoMark` function (lines 57-72 in current `Layout.tsx`) with:

```tsx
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
      {/* Outer ring nodes and lines */}
      <g className={styles.logoOuter}>
        {/* Outer nodes */}
        <circle cx="14" cy="6"  r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="21" cy="10" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="21" cy="18" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="14" cy="22" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="7"  cy="18" r="1.5" fill="currentColor" opacity="0.7" />
        <circle cx="7"  cy="10" r="1.5" fill="currentColor" opacity="0.7" />

        {/* Outer ring lines */}
        <line x1="14" y1="6"  x2="21" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="10" x2="21" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="21" y1="18" x2="14" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="14" y1="22" x2="7"  y2="18" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="7"  y1="18" x2="7"  y2="10" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="7"  y1="10" x2="14" y2="6"  stroke="currentColor" strokeWidth="1" opacity="0.35" />

        {/* Star spokes from center to outer nodes */}
        <line x1="14" y1="14" x2="14" y2="6"  stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="21" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="21" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="14" y2="22" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="7"  y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <line x1="14" y1="14" x2="7"  y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      </g>

      {/* Center node */}
      <circle
        cx="14"
        cy="14"
        r="2.5"
        fill="currentColor"
        opacity="0.9"
        className={styles.logoCenter}
      />

      {/* IA monogram */}
      <text
        x="14"
        y="16.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="7"
        fontFamily="var(--font-mono)"
        letterSpacing="0.5"
        opacity="0"
        className={styles.logoText}
      >
        IA
      </text>
    </svg>
  );
}
```

- [ ] **Step 2: Run tests**

Run: `npx vitest run src/components/Layout.test.ts`

Expected: LogoMark tests PASS (7 circles + 12 lines + IA), but Layout sidebar test still FAILS because `v0.1` is still there and "Interactive"/"Architecture" are not.

- [ ] **Step 3: Commit**

```bash
git add src/components/Layout.tsx
git commit -m "feat: add connected-node mesh logo mark with IA monogram"
```

---

### Task 3: Replace sidebar version tag with project name text

**Files:**
- Modify: `src/components/Layout.tsx:101`

- [ ] **Step 1: Replace versionTag**

In `Layout.tsx`, find the `versionTag` div near line 101:

```tsx
<div className={styles.versionTag}>v0.1</div>
```

Replace with:

```tsx
<div className={styles.projectName}>
  <span>Interactive</span>
  <span>Architecture</span>
</div>
```

- [ ] **Step 2: Run tests**

Run: `npx vitest run src/components/Layout.test.ts`

Expected: All tests PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/Layout.tsx
git commit -m "feat: replace version tag with project name in sidebar"
```

---

### Task 4: Add hover animation and text CSS

**Files:**
- Modify: `src/components/Layout.module.css`

- [ ] **Step 1: Remove dead versionTag styles and add new styles**

In `Layout.module.css`, find and delete the `.versionTag` block (lines 91-100):

```css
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
```

Immediately after the deleted block, add:

```css
.projectName {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 1px solid var(--border-dim);
  gap: 1px;
}

.projectName span {
  font-size: 7px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  letter-spacing: 1px;
  text-transform: uppercase;
  line-height: 1;
}
```

Then add the hover animation styles. Find `.logoMarkSvg` (line 28-30) and append after it:

```css
.logoMarkSvg .logoOuter {
  transition: opacity 200ms ease-out, transform 200ms ease-out;
  transform-origin: center;
}

.logoMarkSvg:hover .logoOuter {
  opacity: 0;
  transform: scale(0.6);
}

.logoMarkSvg .logoText {
  transition: opacity 200ms ease-in;
}

.logoMarkSvg:hover .logoText {
  opacity: 0.9;
}

.logoMarkSvg .logoCenter {
  transition: filter 200ms ease-out, transform 200ms ease-out;
  transform-origin: center;
}

.logoMarkSvg:hover .logoCenter {
  filter: drop-shadow(0 0 3px currentColor);
  transform: scale(1.4);
}
```

- [ ] **Step 2: Run tests**

Run: `npx vitest run src/components/Layout.test.ts`

Expected: All tests still PASS (CSS changes do not affect HTML output).

- [ ] **Step 3: Run full check**

Run: `just check`

Expected: PASS (typecheck + lint + test-ci all green).

- [ ] **Step 4: Commit**

```bash
git add src/components/Layout.module.css
git commit -m "style: add logo hover animation and sidebar project name styles"
```

---

## Self-Review Checklist

### 1. Spec coverage

| Spec Requirement | Implementing Task |
|-------------------|-------------------|
| 28×28 SVG with center node + 6 outer nodes | Task 2 |
| 6 star spokes + 6 outer ring lines | Task 2 |
| IA text faded in on hover | Task 2 (SVG) + Task 4 (CSS hover) |
| Center node pulses on hover | Task 4 (`transform: scale` + `drop-shadow`) |
| Remove version tag | Task 3 |
| Add "Interactive Architecture" text | Task 3 |
| No layout or dependency changes | Verified in all tasks |

All requirements covered.

### 2. Placeholder scan

- [x] No "TBD", "TODO", "fill in later" — none found
- [x] No vague "add validation" or "handle edge cases" — none found
- [x] No "similar to Task N" — each task has complete code
- [x] No abstract descriptions without code — all changes have exact code blocks

### 3. Type consistency

- `LogoMark` remains a zero-argument JSX function returning `React.ReactElement` — consistent with prior definition
- `styles` object keys (`logoOuter`, `logoCenter`, `logoText`, `projectName`) are new but consistent with CSS Modules pattern
- No renamed variables or mismatched signatures between tasks
