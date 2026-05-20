# Multi-Pattern Navigation Design

**Date:** 2026-05-20  
**Feature:** Navigation bar with 3 pattern pages (Command Bus, Event Bus, Query Bus)

## Overview

Add a left-sidebar navigation system that allows users to switch between three architecture pattern pages. Each page displays an empty React Flow diagram that fills the available space, with a header showing the page title. The implementation uses React Router for client-side navigation.

## Architecture

### Routing Structure

- `/command-bus` — Command Bus pattern page
- `/event-bus` — Event Bus pattern page
- `/query-bus` — Query Bus pattern page

The router is configured in `App.tsx` with three route definitions. A shared `Layout` component wraps all routes.

### Component Hierarchy

```
<App>
  <BrowserRouter>
    <Layout>
      <Outlet />  {/* Renders current page component */}
    </Layout>
  </BrowserRouter>
</App>
```

Each page component (`CommandBusPage`, `EventBusPage`, `QueryBusPage`) contains a `PatternDiagram` component that wraps React Flow.

## Layout Specification

### Sidebar Navigation

- **Position:** Fixed left sidebar, full viewport height
- **Width:** ~120-150px (final width TBD during implementation)
- **Background:** Dark color from blueprint.css tokens
- **Content:** Three navigation buttons, one per pattern
- **Active State:** Highlighted button (contrasting color) indicates current page
- **Interaction:** Click navigates to the corresponding route
- **Styling:** CSS Module (`Layout.module.css`)

### Header

- **Position:** Horizontal bar above the diagram
- **Content:** Page title (e.g., "Command Bus")
- **Styling:** Minimal, subtle border or background to separate from diagram content
- **Height:** ~40-50px (final height TBD)
- **Typography:** Use blueprint.css font stack and color tokens

### Diagram Area

- **Fill:** All remaining vertical space after header
- **Content:** React Flow canvas, empty by default
- **Responsive:** Expands/contracts with viewport, respects sidebar width
- **Component:** `PatternDiagram` wraps `<ReactFlowProvider>` and `<ReactFlow />`

## File Structure

```
src/
  pages/
    CommandBusPage.tsx           # Route component, renders PatternDiagram
    EventBusPage.tsx             # Route component, renders PatternDiagram
    QueryBusPage.tsx             # Route component, renders PatternDiagram
  components/
    Layout.tsx                   # Sidebar + header wrapper, <Outlet /> for pages
    Layout.module.css            # Sidebar and header styles
    PatternDiagram.tsx           # React Flow wrapper component
    PatternDiagram.module.css    # Diagram container styles
  App.tsx                        # Router setup, route definitions
```

## Styling Approach

- **Design Tokens:** Import and use colors, fonts, spacing from `src/styles/blueprint.css`
- **Component Styles:** CSS Modules co-located with components
- **Sidebar:** Dark background (e.g., `--blueprint-dark-bg` or equivalent), text color with sufficient contrast
- **Active Button:** Use accent color (e.g., `--blueprint-accent-color` or green from existing palette)
- **Header:** Subtle border or light background to visually separate from diagram
- **No Tailwind, no inline styles:** Follow the project's CSS Module convention

## Behavior

1. App loads with default route (`/command-bus`)
2. User clicks a sidebar button → React Router navigates to the route
3. Layout re-renders with updated page title
4. React Flow diagram area is empty but mounted and ready for future content
5. Page state is preserved in the URL (browser back/forward works)

## Future Extensibility

- Diagram content (nodes, edges) can be added per-page without touching the layout
- Additional patterns can be added by creating a new page component and route
- Sidebar can be enhanced later (e.g., collapsible on mobile, icons, descriptions)

## Testing

- Route navigation: verify each button navigates to the correct URL
- Layout rendering: confirm sidebar, header, and diagram area render in correct positions
- React Flow: ensure the empty canvas renders without errors
- Responsive: basic check that layout responds to viewport changes (out of scope for initial implementation)

## Out of Scope

- Diagram node/edge content
- Mobile responsiveness (sidebar collapse, responsive font sizes)
- Animations or transitions between pages
- Accessibility enhancements beyond semantic HTML
