#!/usr/bin/env bash

# Starts the web app's dev server on the Node version in .nvmrc, whatever Node
# the shell has. `npm run dev` runs this script, and so does the Claude preview
# configuration `web-dev`. Extra arguments go to Vite.
#
# Port: the Claude preview passes a free port in PORT, and Vite must take
# exactly that one. Without PORT, Vite asks for 5173 and takes the next free
# port when it is busy, so several worktrees can run at once. Vite prints the URL.

set -e

REPO_ROOT=$(cd "$(dirname "$0")/.." && pwd)

# The Claude desktop app may start this without a login shell, so NVM_DIR can
# be unset even where nvm is installed.
NVM_DIR=${NVM_DIR:-$HOME/.nvm}

if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    echo "nvm was not found in $NVM_DIR. Install nvm (https://github.com/nvm-sh/nvm) or set NVM_DIR, then run this again." >&2
    exit 1
fi

# --no-use: switch only to the version in .nvmrc, never to nvm's default.
. "$NVM_DIR/nvm.sh" --no-use

cd "$REPO_ROOT"
if ! nvm use; then
    echo "The Node version in .nvmrc ($(cat .nvmrc)) is not installed. Run: nvm install" >&2
    exit 1
fi

# Each checkout needs its own copy of the .NET development certificate in
# .certs/. Exporting it here means a new worktree needs no manual step. Without
# dotnet, or when the export fails, Vite serves http and prints a warning.
if [ ! -f .certs/localhost.pem ] || [ ! -f .certs/localhost.key ]; then
    if command -v dotnet >/dev/null 2>&1; then
        mkdir -p .certs
        dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password ||
            echo "Exporting the .NET development certificate failed; the app will use http." >&2
    else
        echo "dotnet was not found, so no certificate was exported; the app will use http." >&2
    fi
fi

if [ -n "${PORT:-}" ]; then
    set -- --port "$PORT" --strictPort "$@"
fi

exec npm run dev -w @cdb/web -- "$@"
