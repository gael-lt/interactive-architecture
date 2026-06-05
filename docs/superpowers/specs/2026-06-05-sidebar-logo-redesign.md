# Sidebar Logo Redesign

## Scope

Replace the generic nested-square logo mark with a pattern-themed node-mesh icon and add a hover animation that morphs the icon into an "IA" monogram. Replace the sidebar "v0.1" tag with the project name.

## Motivation

The current logo is an uninspired concentric-rectangles SVG that carries no identity. The sidebar also shows a version number that means nothing to users. This redesign gives the project a recognizable mark and places its name where users expect it.

## Design

### Logo Mark (SVG)

A 28×28 SVG with the following elements, all using `currentColor` so it inherits the sidebar's cyan accent:

- **Center node:** circle at (14, 14), r=2, opacity 0.9
- **6 outer nodes:** circles at radius ~9 from center on a hexagonal ring, r=1.5, opacity 0.7
- **Star spokes:** 6 lines from center to each outer node, stroke-width 1, opacity 0.5
- **Outer ring:** 6 lines connecting adjacent outer nodes, stroke-width 1, opacity 0.35

The outer ring and outer nodes sit slightly closer to the edge than the spokes to avoid visual clutter.

### Hover Animation

On `:hover` of the logo mark container:

1. Outer nodes scale to `0` (opacity 0) over `250ms ease-out`
2. Outer ring lines shrink to center (scale to near 0 from outer endpoints)
3. Center node pulses slightly (scale 1 → 1.2 → 1) with a subtle glow via `filter: drop-shadow`
4. **"IA" monogram** fades in (opacity 0 → 1) centered at (14, 14), 8px JetBrains Mono, uppercase, tracking 1px

All animation driven by CSS transitions on the SVG elements via class changes.

### Sidebar Text

Remove the `versionTag` div and replace it with a stacked label:

- **Line 1:** "Interactive" — 7px, uppercase, letter-spacing 2px, `var(--text-muted)`
- **Line 2:** "Architecture" — same styling

Both lines sit below the logo mark, centered, within the existing 72px sidebar width.

## Files Changed

| File | Change |
|------|--------|
| `src/components/Layout.tsx` | Replace `LogoMark` SVG; add sidebar text |
| `src/components/Layout.module.css` | Add hover animation CSS; add text styles; remove `versionTag` styles |

## Non-Goals

- No changes to sidebar width or overall layout
- No JavaScript animation library — pure CSS transitions
- No new dependencies

## Testing

- Visual check: logo renders clearly at 28px default and hover state looks smooth
- Hover animation feels responsive (no lag)
- Sidebar text fits within 72px column without wrapping
