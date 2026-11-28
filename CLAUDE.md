# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

Interactive architecture is an interactive SPA that explains software architecture patterns by running real TypeScript implementations in the browser. Each user action executes once and emits domain facts, which become semantic events on a deterministic timeline. The user clicks **Next** through each observable step and **End** at the final step while a diagram, explanations, and event history stay in sync. The graphical style is technical blueprint.

## Commands

All workflows go through `just`. Never document or suggest raw `npm`/`vite`/`vitest` commands.

```bash
just                        # list all tasks
just setup                  # install tools, dependencies, and Playwright browsers
just dev                    # start dev server
just check                  # Biome formatting, lint, and import checks
just fix                    # apply safe Biome fixes
just typecheck              # strict project-reference typecheck
just test                   # run unit and component tests once
just test-watch             # Vitest watch mode
just coverage               # run tests with coverage
just test-e2e               # browser matrix with managed dev server
just test-e2e-ui            # Playwright UI mode
just build                  # production build
just verify                 # check + typecheck + test + e2e + build
```

## Git hooks and commits

hk manages the hooks configured in `hk.pkl`:

- Pre-commit checks cover repository hygiene, Biome, TypeScript, the production build, Vitest, and Playwright, subject to each step's file filters.
- The commit-message hook enforces Conventional Commits.
- Run `hk install` once after cloning if the hooks are not enabled.
- Use `hk validate` to validate the configuration and `hk check` to run configured checks.
- Do not bypass failing hooks. Fix the underlying issue or report it accurately.

## Architecture

- `src/domain/`: pure TypeScript behavior and observed domain facts; no React, CSS, or browser-rendering imports.
- `src/simulation/`: semantic events, logical timelines, and framework-independent playback.
- `src/patterns/`: scenario wiring, actions, adapters, pure projections, explanations, custom nodes, and the route registry.
- `src/components/`: application shell, cumulative `PlaybackSession`, and shared UI.
- `src/visualization/`: generic React Flow/ELK renderer and semantic-event tooltip.

Playback must never re-execute domain actions. New actions append to the cumulative recording only at its live end. The interface intentionally exposes manual Next/End stepping rather than autoplay or seek controls. See `docs/architecture.md` and `docs/simulation.md`.

## Code style and design principles

### Functional programming

- Prefer pure functions: same inputs → same outputs, no hidden state mutations
- Treat data as immutable — return new objects/arrays instead of mutating in place
- Keep side effects (I/O, DOM, events) at the boundaries; pure transformation logic in the middle
- Compose small, single-purpose functions rather than writing large procedural blocks

### Clean code

- Names explain intent, not implementation — `findOrderById` not `doQuery`
- A function does one thing; if you need "and" to describe it, split it
- No magic numbers or strings — extract named constants
- Prefer early returns over nested conditions

### Object calisthenics

- One level of indentation per method
- No `else` after a `return` (use guard clauses)
- Wrap domain primitives in value objects when they carry meaning (e.g. `NodeId` not `string`)
- First-class collections — a class that wraps a collection has no other fields
- One dot per line — `a.b.c` is a smell; ask the intermediate object for what you need
- No abbreviations — `ExecutionContext` not `ExCtx`, `description` not `desc`
- Keep files small and focused; a file growing large is a signal it does too much

### SOLID

- **S** — every class/module has one reason to change; `PlaybackController` advances logical time, `PlaybackSession` coordinates recording, and pattern projectors derive scene state — keep them separate
- **O** — extend by adding new primitives or patterns, not by modifying base classes
- **L** — subclasses of `Handler`, `Store`, `Bus` must honour the base contract; `execute()` must not bypass the step machinery
- **I** — prefer narrow interfaces over fat ones; callers should not depend on methods they don't use
- **D** — depend on abstractions (`Bus<T>`, `Handler<T>`) not concrete implementations; inject dependencies rather than constructing them inside

### CSS approach

Global design tokens live in `src/styles/main.css` (colors, font stacks, animation durations as CSS custom properties). Component styles use **CSS Modules** (`.module.css` co-located with the component). No Tailwind. Keep visual values in CSS; inline styles are limited to dynamic React Flow positioning and picker custom properties.

## Git

- No `Co-Authored-By:` trailers in commits
- Do not run `git init` or set `git config user.*` — the user controls identity
- Use **Conventional Commits**: `type(scope): message`
  - `feat:` new feature or capability
  - `fix:` bug fix
  - `refactor:` restructuring without behaviour change
  - `test:` adding or updating tests
  - `docs:` documentation only
  - `chore:` tooling, deps, config
  - `style:` formatting, CSS changes
  - Keep the subject line under 72 characters, imperative mood ("add X" not "added X")
