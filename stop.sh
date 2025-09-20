#!/bin/bash

# Stop script for Reproneet Application
echo "🛑 Stopping Reproneet Application..."

# Stop all services
docker compose down

echo "✅ Application stopped successfully!"
echo ""
echo "🗑️  To remove all data (including database): docker compose down -v"
echo "🔄 To restart: ./start.sh"
