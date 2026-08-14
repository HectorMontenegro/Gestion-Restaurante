#!/bin/bash
set -e

PROJECT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "Running migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput --clear

echo "Seeding data..."
# Run seed data to ensure users and basic config exist
python seed_data.py

echo "Starting Daphne (HTTP + WebSocket)..."
exec daphne -b 0.0.0.0 -p "${PORT:-8002}" restaurant.asgi:application
