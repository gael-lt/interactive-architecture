# Interarchi — all developer workflows live here.

# 📋 List all available tasks (default)
default:
    @just --list

# 🏁 Init the project
init:
    npm install

# 🚀 Start the Vite dev server
dev:
    npm run dev

# 🏗️  Build for production
build:
    npm run build

# 🔍 Preview the production build locally
preview:
    npm run preview

# 🧪 Run tests in watch mode
test:
    npm run test

# 🧪 Install Playwright browser engines
test-e2e-install:
    npx playwright install

# 🧪 Run e2e tests
test-e2e *ARGS:
    npx playwright test {{ARGS}}

# ✅ Run tests once (CI mode)
test-ci:
    npm run test:ci

# 🎯 Run a specific test file — usage: just test-file src/framework/runtime/events.test.ts
test-file FILE:
    npm run test:ci -- {{FILE}}

# 🔎 Type-check without emitting
typecheck:
    npm run typecheck

# 🧹 Lint source files
lint:
    npm run lint

# ✨ Format source files
fmt:
    npm run fmt

# 🛡️  Run all checks (build + typecheck + lint + tests) — use before committing
check: build typecheck lint test-ci
    @echo "✅ All checks passed."
