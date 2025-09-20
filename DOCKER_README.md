# Reproneet Application - Docker Deployment

This guide will help you deploy the Reproneet application on an Ubuntu server using Docker.

## 🚀 Quick Start

### Prerequisites
- Ubuntu 18.04+ server
- Root or sudo access
- Internet connection

### Automated Deployment

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd sql-reproneet-db-fetch
   ```

2. **Run the deployment script:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

3. **Configure environment:**
   ```bash
   nano .env
   ```

4. **Start the application:**
   ```bash
   sudo systemctl start reproneet
   ```

## 🐳 Manual Docker Setup

### 1. Install Docker and Docker Compose

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Logout and login again to apply docker group changes
```

### 2. Configure Environment

Copy the environment template and update it:

```bash
cp docker.env .env
nano .env
```

Update the following variables:
- `MYSQL_ROOT_PASSWORD`: Strong password for MySQL root
- `MYSQL_PASSWORD`: Strong password for application database user
- `JWT_SECRET`: Strong secret key for JWT tokens

### 3. Build and Start

```bash
# Make scripts executable
chmod +x start.sh stop.sh

# Start the application
./start.sh
```

## 📁 Project Structure

```
sql-reproneet-db-fetch/
├── Dockerfile                 # Docker image configuration
├── docker-compose.yml         # Multi-container setup
├── .dockerignore             # Docker ignore file
├── docker.env                # Environment template
├── nginx.conf                # Nginx configuration
├── start.sh                  # Start script
├── stop.sh                   # Stop script
├── deploy.sh                 # Deployment script
└── DOCKER_README.md          # This file
```

## 🔧 Services

The application consists of three services:

1. **MySQL Database** (Port 3306)
   - Database: `reproneet_db`
   - User: `reproneet_user`
   - Persistent data storage

2. **Next.js Application** (Port 3000)
   - API endpoints
   - Web interface
   - Prisma ORM

3. **Nginx Reverse Proxy** (Port 80/443)
   - Load balancing
   - SSL termination
   - Rate limiting

## 🌐 Access Points

- **Web Application**: http://your-server-ip
- **API Endpoints**: http://your-server-ip/api
- **Health Check**: http://your-server-ip/health

## 📊 Management Commands

### Start/Stop Services
```bash
# Start all services
./start.sh

# Stop all services
./stop.sh

# Restart services
docker-compose restart
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f mysql
docker-compose logs -f nginx
```

### Database Operations
```bash
# Run migrations
docker-compose exec app npx prisma db push

# Access database shell
docker-compose exec mysql mysql -u reproneet_user -p reproneet_db

# Backup database
docker-compose exec mysql mysqldump -u reproneet_user -p reproneet_db > backup.sql
```

### System Service Management
```bash
# Start service
sudo systemctl start reproneet

# Stop service
sudo systemctl stop reproneet

# Check status
sudo systemctl status reproneet

# Enable auto-start
sudo systemctl enable reproneet
```

## 🔒 Security Considerations

1. **Change default passwords** in `.env` file
2. **Use strong JWT secret** for production
3. **Configure firewall** to restrict access
4. **Enable SSL/TLS** for production deployment
5. **Regular backups** of database and uploads

## 🚨 Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   sudo netstat -tulpn | grep :80
   sudo systemctl stop apache2  # or nginx
   ```

2. **Permission denied:**
   ```bash
   sudo usermod -aG docker $USER
   # Logout and login again
   ```

3. **Database connection failed:**
   ```bash
   docker-compose logs mysql
   docker-compose restart mysql
   ```

4. **Application not starting:**
   ```bash
   docker-compose logs app
   docker-compose exec app npx prisma generate
   ```

### Reset Everything
```bash
# Stop and remove all containers and volumes
docker-compose down -v

# Remove all images
docker system prune -a

# Start fresh
./start.sh
```

## 📈 Monitoring

### Health Checks
- Application: http://your-server-ip/health
- Database: `docker-compose exec mysql mysqladmin ping`

### Resource Usage
```bash
# Container stats
docker stats

# Disk usage
docker system df
```

## 🔄 Updates

To update the application:

1. **Pull latest changes:**
   ```bash
   git pull origin main
   ```

2. **Rebuild and restart:**
   ```bash
   docker-compose down
   docker-compose up --build -d
   ```

3. **Run migrations:**
   ```bash
   docker-compose exec app npx prisma db push
   ```

## 📞 Support

For issues and questions:
- Check logs: `docker-compose logs -f`
- Verify configuration: `docker-compose config`
- Test connectivity: `curl http://localhost/health`

