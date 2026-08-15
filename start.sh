#!/bin/bash

# Activate the Python virtual environment
if [ -d ".venv" ]; then
    source .venv/bin/activate
    # Install pnpm in the virtual environment
    npm install -g pnpm --prefix .venv
fi

# Install project dependencies and start the project using pnpm
pnpm install
pnpm start
