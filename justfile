# ❓ Show available commands
help:
    @just --list --unsorted

# 🛠️ Install mise tools and project dependencies
setup:
    mise install
    bun install
    playwright install chromium webkit

# 🤖 Install locked dependencies and browsers on a CI runner
setup-ci:
    bun install --frozen-lockfile
    playwright install --with-deps chromium webkit

# 🚀 Start the Vite development server
dev:
    vite --open

# 🏗️ Build the production application
build base="/":
    tsc -b && vite build --base "{{ base }}"

# 🌍 Build for GitHub Pages under a base path
build-pages base="/interactive-architecture/": (build base)
    cp dist/index.html dist/404.html

# 👀 Preview the production build
preview:
    vite preview

# 🔎 Run TypeScript type checking
typecheck:
    tsc -b --pretty false

# 🧹 Check formatting, linting, and import organization
check:
    biome check .

# 🚫 Reject comments in source code
check-comments *files:
    bun tools/check-no-comments.ts {{ files }}

# 🛠️ Apply safe Biome fixes
fix:
    biome check --write .

# 🧪 Run unit and component tests
test:
    vitest run

# 👀 Run tests in watch mode
test-watch:
    vitest

# 📊 Run tests with coverage
coverage:
    vitest run --coverage

# 🎭 Run Playwright browser tests
test-e2e:
    playwright test

# 🖥️ Open Playwright UI mode
test-e2e-ui:
    playwright test --ui

# ✅ Run all local validation
verify: check check-comments typecheck test test-e2e build
    @echo "✅ All checks passed!"
