#!/bin/bash

# Start script for Reproneet Application
echo "🚀 Starting Reproneet Application..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p uploads
mkdir -p ssl

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📋 Creating .env file from template..."
    cp docker.env .env
    echo "⚠️  Please update .env file with your actual configuration before running the application."
fi

# Build and start the application
echo "🔨 Building and starting the application..."
docker compose --env-file .env up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
docker compose ps

# Run database migrations
echo "🗄️  Running database migrations..."
docker compose exec app npx prisma db push

echo "✅ Application started successfully!"
echo "🌐 Application is available at: http://localhost"
echo "🔧 API endpoints are available at: http://localhost/api"
echo ""
echo "📊 To view logs: docker compose logs -f"
echo "🛑 To stop: docker compose down"
echo "🔄 To restart: docker compose restart"
