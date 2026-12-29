#!/usr/bin/env bash
set -euo pipefail

if [ ! -f ".env" ]; then
  echo "Creating .env from .env.vps.example..."
  cp .env.vps.example .env
  echo "Please edit .env with your VPS IP/domain and database password, then re-run ./vps/deploy.sh"
  exit 1
fi

echo "Building and starting Abuyemen VPS stack (PostgreSQL + API + Admin + Nginx)..."
docker compose --env-file .env up -d --build

echo ""
echo "Waiting for API healthcheck..."
sleep 5
docker compose ps

echo ""
echo "Deployment complete!"
echo "Check API health: curl http://localhost:${API_PORT:-3001}/health"
