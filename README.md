# Interactive Architecture

<p align="center">
  <a href="https://gael-lt.github.io/interactive-architecture/">
    <img src="docs/images/live-demo.svg" alt="Open the live demo" width="360" height="64">
  </a>
</p>

Interactive Architecture is a React + TypeScript single-page application for exploring software architecture patterns. Each pattern runs a real TypeScript domain implementation in the browser while a synchronized diagram and explanation reveal what happened.

An action executes the domain **once**. The emitted domain facts are adapted into semantic events on a deterministic timeline; manual playback then projects that recording into scene state without executing the action again.

The landing page introduces the coffee shop with an event storming, then leads to the journey and the patterns.

## Patterns

| Pattern                   | What the scenario demonstrates                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Transaction Script**    | A client updates or reads items through transaction controllers and an in-memory database.           |
| **Domain Model**          | Clients ask an item to change, and the item enforces its own rule.                                   |
| **Repository**            | Clients get and save items, and the repository translates them to and from database rows.            |
| **Command Bus**           | A client dispatches shape or color commands, and the bus routes each command to exactly one handler. |
| **Bus Middleware**        | The bus logs every command before and after its handler runs.                                        |
| **Query Bus**             | A client asks for an item's color or shape, and one handler returns a result through the bus.        |
| **Event Bus**             | A client publishes shape or color events, and the bus broadcasts them to every matching subscriber.  |
| **Read Model Projection** | A projection turns color events into a list of items by color, ready for a client to read.           |
| **Event Sourcing**        | Every change is kept as an event, so an item can be read as it is now or as it was in the past.      |

Choose a pattern in the sidebar and start an action from its client node. Use **Next** in the explanation tooltip to apply each step, **Previous** to go back one step, and **End** to acknowledge the final step. A new action can start only after the current action is complete.

## Journey

The journey follows one coffee shop as its architecture evolves. All nine stages are available: **Transaction Script** at `/journey/transaction-script`, **Domain Model** at `/journey/domain-model`, **Repository** at `/journey/repository`, **Command Bus** at `/journey/command-bus`, **Bus Middleware** at `/journey/bus-middleware`, **Query Bus** at `/journey/query-bus`, **Event Bus** at `/journey/event-bus`, **Projection and CQRS** at `/journey/projection`, and **Event Sourcing** at `/journey/event-sourcing`. See the [vision](docs/vision.md) for the problem each stage fixes.

## Developer workflows

All workflows go through [`just`](https://github.com/casey/just). Run `just` to list the available tasks.

```bash
just setup         # install tools, dependencies, and Playwright browsers
just dev           # start the development server
just build         # create a production build
just build-pages   # create a production build for GitHub Pages
just preview       # preview the production build

just test          # run unit and component tests once
just test-watch    # run tests in watch mode
just coverage      # run tests with coverage
just test-e2e      # run the browser matrix with a managed dev server
just test-e2e-ui   # open Playwright UI mode

just typecheck     # type-check without emitting files
just check         # check formatting, linting, and import organization
just fix           # apply safe Biome fixes
just verify        # run all local validation
```

## Deployment

Every push to `main` runs `just verify`, then publishes the application to GitHub Pages through `.github/workflows/deploy-pages.yml`. The repository's Pages source must be set to **GitHub Actions**.

## Git hooks

Run `hk install` once after cloning to enable the Git hooks. Pre-commit checks cover repository hygiene, Biome, TypeScript, the production build, Vitest, and Playwright, subject to each step's file filters. The commit-message hook enforces Conventional Commits.

Use `hk check` to run the configured checks and `hk validate` to validate `hk.pkl`.

## Documentation

- [Architecture](docs/architecture.md) — layers, pattern definitions, execution pipeline, and registry.
- [Simulation and playback](docs/simulation.md) — facts, semantic events, logical time, projections, and controls.
- [Visualization](docs/visualization.md) — React Flow, ELK, explanations, and CSS Modules.
- [Explanation strategy](docs/explanation-strategy.md) — what each component says as information travels through a diagram.
- [Adding a pattern](docs/adding-a-pattern.md) — the implementation checklist for a new scenario.

Architecture decisions:

- [ADR 0001: Separate domain execution from presentation](docs/adr/0001-domain-separation.md)
- [ADR 0002: Use logical time for deterministic playback](docs/adr/0002-logical-time.md)
- [ADR 0003: Keep cumulative recordings](docs/adr/0003-cumulative-recordings.md)
