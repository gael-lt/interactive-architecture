# Futuristic Terminal Style — Design Spec

**Date:** 2026-05-21
**Scope:** Tokens + restyle existing components (Layout, PatternDiagram)
**Status:** Approved

---

## Overview

Replace the current "technical dark blueprint" aesthetic with a **futuristic terminal** style. Pure black backgrounds, six neon accent colors with glow effects, full monospace typography (JetBrains Mono), and a dot-grid canvas backdrop. Motion is deliberately restrained: the only animation is a CSS `box-shadow` glow that transitions on/off in 200ms.

---

## 1. Design Tokens (`src/styles/blueprint.css`)

Replace the current six variables with the full token set below.

### Backgrounds

| Token | Value | Role |
|---|---|---|
| `--bg-base` | `#03080f` | Page / diagram canvas background |
| `--bg-surface` | `#060b14` | Sidebar, header, raised panels |
| `--bg-raised` | `#0a1020` | Modals, tooltips, elevated surfaces |
| `--bg-hover` | `#111827` | Interactive hover state fill |

### Accent colors — six ramps (full / dim / muted / ghost / rgb)

Each accent has five tiers: base neon, lighter tint (`-dim`), dark shade (`-muted`), near-transparent ghost (`-ghost`), and a raw RGB triplet (`-rgb`) used to construct `rgba()` values dynamically in CSS.

| Name | Base | Dim | Muted | Ghost | RGB triplet |
|---|---|---|---|---|---|
| cyan | `#22d3ee` | `#67e8f9` | `#0e7490` | `rgba(34,211,238,0.12)` | `34,211,238` |
| violet | `#a78bfa` | `#c4b5fd` | `#6d28d9` | `rgba(167,139,250,0.12)` | `167,139,250` |
| orange | `#fb923c` | `#fdba74` | `#c2410c` | `rgba(251,146,60,0.12)` | `251,146,60` |
| green | `#22c55e` | `#86efac` | `#15803d` | `rgba(34,197,94,0.12)` | `34,197,94` |
| blue | `#3b82f6` | `#93c5fd` | `#1d4ed8` | `rgba(59,130,246,0.12)` | `59,130,246` |
| yellow | `#eab308` | `#fde047` | `#a16207` | `rgba(234,179,8,0.12)` | `234,179,8` |

Token form in CSS: `--cyan-rgb: 34, 211, 238;` — consumed as `rgba(var(--cyan-rgb), 0.08)`.

### Dynamic accent injection

`TerminalNode` and nav items need per-instance accent colors. To avoid inline styles (per project conventions), each component receives a `data-accent="cyan"` attribute. CSS modules use attribute selectors:

```css
[data-accent="cyan"] { --node-accent: var(--cyan); --node-accent-rgb: var(--cyan-rgb); }
[data-accent="violet"] { --node-accent: var(--violet); --node-accent-rgb: var(--violet-rgb); }
/* etc. */
```

`border`, `color`, `box-shadow`, and `background` in the module then reference `var(--node-accent)` and `rgba(var(--node-accent-rgb), <alpha>)`.

### Text

| Token | Value | Role |
|---|---|---|
| `--text` | `#e2e8f0` | Primary body text |
| `--text-dim` | `#94a3b8` | Secondary / meta text |
| `--text-muted` | `#475569` | Placeholder, disabled, comments |

### Borders

| Token | Value | Role |
|---|---|---|
| `--border` | `rgba(34,211,238,0.35)` | Primary structural borders (sidebar edge, header bottom) |
| `--border-dim` | `rgba(34,211,238,0.12)` | Subtle internal dividers |

### Semantic

| Token | Value |
|---|---|
| `--error` | `#f43f5e` |
| `--warning` | `#fbbf24` |
| `--success` | `#22c55e` (same as green base) |

### Typography

| Token | Value |
|---|---|
| `--font-mono` | `"JetBrains Mono", ui-monospace, monospace` |

All text in the app uses `--font-mono`. Hierarchy is expressed through size (9–20px), letter-spacing (0–2px), and color tier (`--text` / `--text-dim` / `--text-muted`). No secondary font.

JetBrains Mono is loaded via `@import` in `src/styles/blueprint.css` from Google Fonts (weights 400 and 500).

---

## 2. Layout restyle (`src/components/Layout`)

### Sidebar

- **Width:** 72px, fixed, `flex-shrink: 0`
- **Background:** `--bg-surface`
- **Right border:** `1px solid var(--border)`
- **Structure (top to bottom):**
  1. Logo mark (28×28 SVG geometric mark) — padded, separated by `--border-dim` bottom rule
  2. Nav items — one per pattern, fills remaining space
  3. Version tag (`v0.1`) — centered, `--text-muted`, separated by `--border-dim` top rule

### Nav items

Each item stacks a small SVG icon (16×16) over a 3-letter all-caps label (7px, letter-spacing 1px). Each pattern is assigned a fixed accent:

| Pattern | Accent | Label |
|---|---|---|
| Command Bus | cyan | CMD |
| Event Bus | blue | EVT |
| Query Bus | orange | QRY |

**Active state:** 2px left bar in the item's accent color with `box-shadow: 0 0 6px <accent>`, ghost background `rgba(accent, 0.08)`. Icon and label at full accent color.

**Idle state:** icon and label at full accent color, no background, no glow, no left bar.

**Hover state:** `background: --bg-hover`, transition 150ms ease.

### Header

- **Height:** 36px, `flex-shrink: 0`
- **Background:** `--bg-surface`
- **Bottom border:** `1px solid rgba(34,211,238,0.20)`
- **Content:** pattern title only — `text-transform: uppercase`, `letter-spacing: 2px`, `font-size: 11px`, color `--text`

No step counter or other controls in the header at this stage.

---

## 3. PatternDiagram restyle (`src/components/PatternDiagram`)

### Canvas

- **Background:** `--bg-base`
- **Dot grid:** SVG `<pattern>` with `<circle r="0.5">` at 24px spacing, fill `rgba(34,211,238,0.25)`. Replaces the ReactFlow `<Background />` component.
- **ReactFlow props:** `panOnDrag={true}`, `zoomOnScroll={true}`, no minimap, no controls panel.

### Custom node — `TerminalNode`

A new component in `src/components/TerminalNode.tsx` registered as a custom node type.

**Structure (per node):**
```
┌─────────────────────┐
│ TYPE-LABEL (8px)    │  ← --text-muted color, letter-spacing 1px, uppercase
│ NodeName (10px)     │  ← accent color, letter-spacing 1px
└─────────────────────┘
```

- **Border-radius:** 0 (sharp corners)
- **Padding:** 8px 12px
- **Border:** `1px solid <accent>`
- **Background (idle):** `transparent`
- **Background (active):** `rgba(accent, 0.03)`
- **Box-shadow (active):** `0 0 10px rgba(accent, 0.6), inset 0 0 8px rgba(accent, 0.04)`
- **Transition:** `box-shadow 200ms ease, background 200ms ease`

The `data` prop on each node carries `{ typeLabel, name, accent, active }`. `accent` is a CSS color value string; the component applies it inline.

### Custom edge — `TerminalEdge`

A new component in `src/components/TerminalEdge.tsx` registered as a custom edge type.

- **Active:** solid `1.5px`, accent color, SVG `<filter>` with `feGaussianBlur stdDeviation="3"` for glow
- **Idle:** dashed (`stroke-dasharray: 5,4`), `1px`, accent color at `0.5` opacity, no filter

The `data` prop carries `{ accent, active }`.

---

## 4. Node state convention

The distinction between active and idle is purely visual (CSS). A node is rendered as active when the current execution step has that node highlighted. The step machinery (not in scope here) will pass `active: true` via node `data`. The style layer does not own the state.

---

## 5. Files changed

| File | Change |
|---|---|
| `src/styles/blueprint.css` | Full token replacement |
| `src/styles/reset.css` | Add JetBrains Mono `@import` |
| `src/components/Layout.module.css` | Restyle sidebar, header |
| `src/components/Layout.tsx` | Assign per-pattern accents, add logo mark |
| `src/components/PatternDiagram.tsx` | Wire custom node/edge types, replace Background |
| `src/components/PatternDiagram.module.css` | Canvas background token |
| `src/components/TerminalNode.tsx` | New file — custom node component |
| `src/components/TerminalNode.module.css` | New file — node styles |
| `src/components/TerminalEdge.tsx` | New file — custom edge component (SVG-only, no CSS module needed) |

---

## 6. Out of scope

- Step player controls (Next button, step counter)
- Landing / hero page
- Responsive / mobile layout
- Actual pattern execution logic
- Animations beyond 200ms CSS transitions
