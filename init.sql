-- Initialize database with basic configuration
-- This file is automatically executed when MySQL container starts

-- Create database if it doesn't exist (already created by environment variables)
-- CREATE DATABASE IF NOT EXISTS reproneet_db;

-- Set character set and collation
ALTER DATABASE reproneet_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user if it doesn't exist (already created by environment variables)
-- CREATE USER IF NOT EXISTS 'reproneet_user'@'%' IDENTIFIED BY 'reproneet_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON reproneet_db.* TO 'reproneet_user'@'%';
FLUSH PRIVILEGES;

-- Set timezone
SET time_zone = '+00:00';

-- Show databases to confirm setup
SHOW DATABASES;

