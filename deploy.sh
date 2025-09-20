#!/bin/bash

# Deployment script for Ubuntu server
echo "🚀 Deploying Reproneet Application to Ubuntu..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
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
echo "🔧 Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    echo "✅ Docker Compose installed successfully!"
else
    echo "✅ Docker Compose is already installed."
fi

# Install additional tools
echo "🛠️  Installing additional tools..."
sudo apt install -y git curl wget unzip

# Create application directory
echo "📁 Setting up application directory..."
APP_DIR="/opt/reproneet"
sudo mkdir -p $APP_DIR
sudo chown $USER:$USER $APP_DIR

# Copy application files
echo "📋 Copying application files..."
cp -r . $APP_DIR/
cd $APP_DIR

# Make scripts executable
chmod +x start.sh stop.sh deploy.sh

# Create systemd service
echo "⚙️  Creating systemd service..."
sudo tee /etc/systemd/system/reproneet.service > /dev/null <<EOF
[Unit]
Description=Reproneet Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=$APP_DIR
ExecStart=$APP_DIR/start.sh
ExecStop=$APP_DIR/stop.sh
TimeoutStartSec=0
User=$USER

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd and enable service
sudo systemctl daemon-reload
sudo systemctl enable reproneet.service

echo "✅ Deployment completed successfully!"
echo ""
echo "🎯 Next steps:"
echo "1. Update the .env file with your configuration: nano $APP_DIR/.env"
echo "2. Start the application: sudo systemctl start reproneet"
echo "3. Check status: sudo systemctl status reproneet"
echo "4. View logs: docker-compose -f $APP_DIR/docker-compose.yml logs -f"
echo ""
echo "🌐 Application will be available at: http://your-server-ip"
echo "🔧 API endpoints: http://your-server-ip/api"

