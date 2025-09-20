#!/bin/bash

# Quick Deployment Script for Reproneet Application
# This script helps you deploy to your server quickly

echo "🚀 Reproneet Quick Deployment Script"
echo "=================================="

# Check if we're on the server or local machine
if [ -f "/etc/os-release" ]; then
    echo "📋 Detected server environment"
    
    # Server deployment
    echo "🔧 Installing Docker and Docker Compose..."
    
    # Update system
    sudo apt update && sudo apt upgrade -y
    
    # Install Docker
    if ! command -v docker &> /dev/null; then
        curl -fsSL https://get.docker.com -o get-docker.sh
        sudo sh get-docker.sh
        sudo usermod -aG docker $USER
        rm get-docker.sh
        echo "✅ Docker installed successfully!"
    else
        echo "✅ Docker is already installed."
    fi
    
    # Install Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
        sudo chmod +x /usr/local/bin/docker-compose
        echo "✅ Docker Compose installed successfully!"
    else
        echo "✅ Docker Compose is already installed."
    fi
    
    # Install additional tools
    sudo apt install -y git curl wget unzip jq
    
    # Create application directory
    APP_DIR="/opt/reproneet"
    sudo mkdir -p $APP_DIR
    sudo chown $USER:$USER $APP_DIR
    
    echo "📁 Application directory created: $APP_DIR"
    echo "📋 Please copy your application files to: $APP_DIR"
    echo "🔧 Then run: cd $APP_DIR && ./start.sh"
    
else
    echo "📋 Detected local machine"
    echo "🔧 Preparing deployment package..."
    
    # Create deployment package
    PACKAGE_NAME="reproneet-deployment-$(date +%Y%m%d-%H%M%S).tar.gz"
    
    tar -czf $PACKAGE_NAME \
        --exclude=node_modules \
        --exclude=.git \
        --exclude=.next \
        --exclude=uploads \
        --exclude=*.log \
        --exclude=.env \
        .
    
    echo "✅ Deployment package created: $PACKAGE_NAME"
    echo ""
    echo "📤 Next steps:"
    echo "1. Upload the package to your server:"
    echo "   scp $PACKAGE_NAME user@your-server-ip:/home/user/"
    echo ""
    echo "2. SSH into your server:"
    echo "   ssh user@your-server-ip"
    echo ""
    echo "3. Extract and deploy:"
    echo "   tar -xzf $PACKAGE_NAME"
    echo "   cd sql-reproneet-db-fetch"
    echo "   chmod +x *.sh"
    echo "   ./quick-deploy.sh"
    echo ""
    echo "4. Configure environment:"
    echo "   cp production.env.template .env"
    echo "   nano .env  # Update with your values"
    echo ""
    echo "5. Start the application:"
    echo "   ./start.sh"
fi

echo ""
echo "🎯 Deployment preparation completed!"
echo "📖 For detailed instructions, see: DEPLOYMENT_GUIDE.md"
