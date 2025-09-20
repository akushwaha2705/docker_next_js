# 🚀 Reproneet Application Deployment Guide

## 📋 Server Requirements

- **OS**: Ubuntu 20.04+ or CentOS 7+
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: 20GB+ free space
- **Network**: Public IP address
- **Access**: Root/sudo privileges

## 🔧 Method 1: Automated Deployment (Recommended)

### Step 1: Prepare Your Local Machine

```bash
# Create a deployment package
tar -czf reproneet-deployment.tar.gz \
  --exclude=node_modules \
  --exclude=.git \
  --exclude=.next \
  --exclude=uploads \
  --exclude=*.log \
  .
```

### Step 2: Upload to Server

```bash
# Upload the package to your server
scp reproneet-deployment.tar.gz user@your-server-ip:/home/user/

# SSH into your server
ssh user@your-server-ip
```

### Step 3: Deploy on Server

```bash
# Extract the package
tar -xzf reproneet-deployment.tar.gz
cd sql-reproneet-db-fetch

# Make deployment script executable
chmod +x deploy.sh

# Run automated deployment
./deploy.sh
```

### Step 4: Configure Environment

```bash
# Edit environment variables
nano /opt/reproneet/.env
```

**Update these values:**
```env
# Database Configuration
MYSQL_ROOT_PASSWORD=your_secure_root_password
MYSQL_DATABASE=reproneet_db
MYSQL_USER=reproneet_user
MYSQL_PASSWORD=your_secure_password

# Application Configuration
NODE_ENV=production
JWT_SECRET=your_super_secure_jwt_secret_key_change_this

# Domain Configuration (if using custom domain)
DOMAIN=your-domain.com
```

### Step 5: Start the Application

```bash
# Start the service
sudo systemctl start reproneet

# Check status
sudo systemctl status reproneet

# View logs
docker compose -f /opt/reproneet/docker-compose.yml logs -f
```

## 🔧 Method 2: Manual Deployment

### Step 1: Install Docker

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
rm get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login again to apply docker group changes
```

### Step 2: Clone/Upload Application

```bash
# Create application directory
sudo mkdir -p /opt/reproneet
sudo chown $USER:$USER /opt/reproneet
cd /opt/reproneet

# Upload your application files here
# (Copy all files from your local project)
```

### Step 3: Configure and Start

```bash
# Copy environment file
cp docker.env .env

# Edit configuration
nano .env

# Start the application
docker compose up --build -d

# Run database migrations
docker compose exec app npx prisma db push
```

## 🌐 Domain and SSL Setup

### Option 1: Using Nginx (Already included)

The application includes Nginx configuration. Update your domain:

```bash
# Edit nginx configuration
nano /opt/reproneet/nginx.conf

# Update server_name
server_name your-domain.com www.your-domain.com;
```

### Option 2: Using Cloudflare (Recommended)

1. Point your domain to your server IP
2. Enable Cloudflare proxy
3. Configure SSL/TLS settings
4. Update DNS records

### Option 3: Let's Encrypt SSL

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔧 Management Commands

### Service Management

```bash
# Start application
sudo systemctl start reproneet

# Stop application
sudo systemctl stop reproneet

# Restart application
sudo systemctl restart reproneet

# Check status
sudo systemctl status reproneet

# Enable auto-start
sudo systemctl enable reproneet
```

### Docker Management

```bash
# View running containers
docker compose ps

# View logs
docker compose logs -f

# Restart specific service
docker compose restart app

# Update application
git pull
docker compose up --build -d

# Backup database
docker compose exec mysql mysqldump -u root -p reproneet_db > backup.sql
```

## 📊 Monitoring and Maintenance

### Health Checks

```bash
# Check application health
curl http://localhost/api/courses

# Check database connection
docker compose exec mysql mysql -u reproneet_user -p reproneet_db -e "SELECT 1;"

# Check disk space
df -h

# Check memory usage
free -h
```

### Log Management

```bash
# View application logs
docker compose logs app --tail=100

# View database logs
docker compose logs mysql --tail=100

# View nginx logs
docker compose logs nginx --tail=100

# Rotate logs (add to crontab)
0 0 * * * docker system prune -f
```

## 🔒 Security Considerations

### Firewall Setup

```bash
# Install UFW
sudo apt install ufw

# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### Database Security

```bash
# Change default passwords
# Update MYSQL_ROOT_PASSWORD and MYSQL_PASSWORD in .env

# Create database backup user
docker compose exec mysql mysql -u root -p -e "
CREATE USER 'backup_user'@'%' IDENTIFIED BY 'backup_password';
GRANT SELECT, LOCK TABLES ON reproneet_db.* TO 'backup_user'@'%';
FLUSH PRIVILEGES;
"
```

## 🚨 Troubleshooting

### Common Issues

1. **Port 80/443 already in use**
   ```bash
   sudo netstat -tulpn | grep :80
   sudo systemctl stop apache2  # or nginx
   ```

2. **Docker permission issues**
   ```bash
   sudo usermod -aG docker $USER
   # Logout and login again
   ```

3. **Database connection issues**
   ```bash
   docker compose exec mysql mysql -u root -p -e "SHOW DATABASES;"
   ```

4. **Application not starting**
   ```bash
   docker compose logs app
   docker compose exec app npx prisma db push
   ```

### Performance Optimization

```bash
# Increase Docker memory limits
# Edit docker-compose.yml and add:
services:
  app:
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M

# Optimize MySQL
# Add to docker-compose.yml mysql service:
command: --default-authentication-plugin=mysql_native_password --innodb-buffer-pool-size=256M
```

## 📞 Support

- **Application URL**: http://your-server-ip
- **API Base URL**: http://your-server-ip/api
- **Health Check**: http://your-server-ip/api/courses

## 🔄 Updates

To update the application:

```bash
cd /opt/reproneet
git pull
docker compose down
docker compose up --build -d
docker compose exec app npx prisma db push
```

---

**🎉 Congratulations! Your Reproneet application is now deployed and running on your server!**
