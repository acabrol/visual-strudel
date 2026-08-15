#!/bin/bash
echo "Stopping the visual-strudel server..."

# Stop astro dev processes
pkill -f "astro dev" 2>/dev/null
pkill -f "pnpm start" 2>/dev/null

# Ensure port 4321 is freed by killing any process bound to it
if command -v lsof &> /dev/null; then
    PIDS=$(lsof -t -i:4321)
    if [ -n "$PIDS" ]; then
        kill -9 $PIDS 2>/dev/null
    fi
fi

echo "Server stopped."
