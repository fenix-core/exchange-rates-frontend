#!/bin/bash

# show errors and exit on error
set -euo pipefail;

cd "$(dirname "${BASH_SOURCE[0]}")";


# nvm source dir
export NVM_DIR="$HOME/.nvm";
if [ -s "$NVM_DIR/nvm.sh" ]; then
  \. "$NVM_DIR/nvm.sh" --no-use;
else
  echo "ERROR: nvm not found at $NVM_DIR/nvm.sh" >&2;
  exit 1;
fi

# Version from .nvmrc (downloaded only when missing)
nvm install;


# First run: local API (`./start.sh --db` in exchange-rates-api) and a random session secret.
# Edit .env to use another API.
if [ ! -f .env ]; then
  session_password="$(openssl rand -hex 32)";
  sed -e "s|^NUXT_API_BASE_URL=.*|NUXT_API_BASE_URL=http://localhost:8181|" \
    -e "s|^NUXT_SESSION_PASSWORD=.*|NUXT_SESSION_PASSWORD=${session_password}|" \
    .env.example > .env;
  echo "Created .env pointing to http://localhost:8181";
fi


pnpm install --frozen-lockfile;

pnpm dev;
