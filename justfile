# Interarchi — all developer workflows live here.

# 📋 List all available tasks (default)
default:
    @just --list

# 🏁 Init the project
init:
    bun install

# 🚀 Start the Vite dev server
dev:
    bun run dev

# 🏗️  Build for production
build:
    bun run build

# 🔍 Preview the production build locally
preview:
    bun run preview

# 🧪 Run tests in watch mode
test:
    bun run test

# 🧪 Install Playwright browser engines
test-e2e-install:
    bunx playwright install

# 🧪 Run e2e tests
test-e2e *ARGS:
    bunx playwright test {{ARGS}}

# ✅ Run tests once (CI mode)
test-ci:
    bun run test:ci

# 🎯 Run a specific test file — usage: just test-file src/framework/runtime/events.test.ts
test-file FILE:
    bun run test:ci -- {{FILE}}

# 🔎 Type-check without emitting
typecheck:
    bun run typecheck

# 🧹 Lint source files
lint:
    bun run lint

# ✨ Format source files
fmt:
    bun run fmt

# 🛡️  Run all checks (build + typecheck + lint + tests) — use before committing
check: build typecheck lint test-ci
    @echo "✅ All checks passed."
