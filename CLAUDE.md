# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

Interactive architecture is an interactive SPA that explains software architecture patterns by running real TypeScript implementations in the browser. The user clicks **Next** to step through execution one observable method call at a time, while a diagram animates in sync. The global graphical style is technical dark blueprint.

## Commands

All workflows go through `just`. Never document or suggest raw `npm`/`vite`/`vitest` commands.

```bash
just                        # list all tasks
just dev                    # start dev server
just test                   # Vitest watch mode
just test-file <path>       # run a single test file
just test-ci                # single run (CI)
just typecheck              # tsc --noEmit
just check                  # typecheck + lint + test-ci
```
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
- **S** — every class/module has one reason to change; `ExecutionContext` holds state, `Player` drives UI, `runStep` gates execution — keep them separate
- **O** — extend by adding new primitives or patterns, not by modifying base classes
- **L** — subclasses of `Handler`, `Store`, `Bus` must honour the base contract; `execute()` must not bypass the step machinery
- **I** — prefer narrow interfaces over fat ones; callers should not depend on methods they don't use
- **D** — depend on abstractions (`Bus<T>`, `Handler<T>`) not concrete implementations; inject dependencies rather than constructing them inside

### CSS approach

Global design tokens live in `src/styles/blueprint.css` (colors, font stacks, animation durations as CSS custom properties). Component styles use **CSS Modules** (`.module.css` co-located with the component). No Tailwind, no inline styles in components.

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
