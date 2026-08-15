#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-production}"

case "$MODE" in
    dev|development)
        MODE="dev"
        ;;
    prod|production|preview)
        MODE="production"
        ;;
    -h|--help|help)
        echo "Usage: ./start.sh [dev|production]"
        echo
        echo "Modes:"
        echo "  dev         Start Astro dev server with hot reload"
        echo "  production  Build and serve the static production app"
        exit 0
        ;;
    *)
        echo "Unknown mode: $MODE" >&2
        echo "Usage: ./start.sh [dev|production]" >&2
        exit 1
        ;;
esac

# Activate the Python virtual environment
if [ -d ".venv" ]; then
    source .venv/bin/activate
fi

if ! command -v pnpm >/dev/null 2>&1; then
    if command -v corepack >/dev/null 2>&1; then
        corepack enable pnpm
    elif [ -d ".venv" ]; then
        npm install -g pnpm --prefix .venv
    else
        npm install -g pnpm
    fi
fi

# Install project dependencies and start the project using pnpm.
pnpm install

if [ "$MODE" = "dev" ]; then
    pnpm dev
else
    pnpm build
    pnpm preview
fi
