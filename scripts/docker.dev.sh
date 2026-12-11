#!/bin/bash
# Start the development environment: Neon Local proxy + app with hot reload
set -euo pipefail

COMPOSE="docker compose"

if [ ! -f ./.env.development ]; then
  echo ".env.development file not found (see the README for the variables it needs)"
  exit 1
fi

if ! docker info > /dev/null 2>&1; then
  echo "Docker is not running"
  exit 1
fi

mkdir -p ./.neon_local

echo "Starting containers (Neon Local creates an ephemeral database branch)..."
$COMPOSE up -d --build --wait

echo "Applying migrations inside the app container..."
$COMPOSE exec app npm run db:migrate

echo ""
echo "App running at http://localhost:${PORT:-3000}"
echo "Stop with: $COMPOSE down"
echo ""
$COMPOSE logs -f app
