# Ocean Fish Delivery - VPS Deployment Guide 🐟

## Prerequisites

### On Your VPS
- Ubuntu 20.04+ or Debian 11+
- Node.js 18+ (using nvm recommended)
- PM2 (process manager)
- Nginx (reverse proxy)
- Domain name (optional, for SSL)

---

## Step 1: Prepare the Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# Install PM2
npm install -g pm2

# Install Nginx
sudo apt install nginx -y
```

---

## Step 2: Upload Project Files

### Option A: Using SCP
```bash
# From your local machine
scp -r ./ocean-fish-delivery user@your-vps-ip:/home/user/
```

### Option B: Using Git
```bash
# On your VPS
cd /home/user
git clone https://github.com/yourusername/ocean-fish-delivery.git
cd ocean-fish-delivery
```

---

## Step 3: Install Dependencies

```bash
cd /home/user/ocean-fish-delivery

# Install all dependencies
npm install

# Build the frontend
npm run build

# Build the backend
npm run build:server
```

---

## Step 4: Configure Environment

```bash
# Create .env file
nano .env
```

Add these variables:
```env
NODE_ENV=production
PORT=5001
VITE_API_URL=https://yourdomain.com/api
```

---

## Step 5: Start with PM2

```bash
# Start the server
pm2 start dist-server/index.js --name ocean-fish

# Save PM2 config
pm2 save

# Enable auto-start on reboot
pm2 startup
```

### PM2 Commands
```bash
pm2 status          # Check status
pm2 logs ocean-fish # View logs
pm2 restart ocean-fish
pm2 stop ocean-fish
```

---

## Step 6: Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/ocean-fish
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend (Vite build)
    location / {
        root /home/user/ocean-fish-delivery/dist;
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://127.0.0.1:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Uploaded images
    location /uploads {
        alias /home/user/ocean-fish-delivery/uploads;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/ocean-fish /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## Step 7: SSL with Let's Encrypt (Optional)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Step 8: Firewall Setup

```bash
# Allow necessary ports
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

---

## Step 9: Database Backup (Recommended)

Create a backup script:
```bash
nano ~/backup-ocean.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y-%m-%d)
BACKUP_DIR="/home/user/backups"
mkdir -p $BACKUP_DIR
cp /home/user/ocean-fish-delivery/data/ocean.db $BACKUP_DIR/ocean_$DATE.db
# Keep only last 7 backups
ls -t $BACKUP_DIR/*.db | tail -n +8 | xargs -r rm
```

```bash
chmod +x ~/backup-ocean.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/user/backup-ocean.sh
```

---

## Quick Deployment Script

Save as `deploy.sh` on your VPS:
```bash
#!/bin/bash
cd /home/user/ocean-fish-delivery
git pull origin main
npm install
npm run build
npm run build:server
pm2 restart ocean-fish
echo "✅ Deployment complete!"
```

---

## Troubleshooting

### Check Logs
```bash
pm2 logs ocean-fish --lines 100
sudo tail -f /var/log/nginx/error.log
```

### Port Already in Use
```bash
sudo lsof -i :5001
sudo kill -9 <PID>
```

### Permission Issues
```bash
sudo chown -R $USER:$USER /home/user/ocean-fish-delivery
chmod -R 755 /home/user/ocean-fish-delivery
```

### Database Issues
```bash
# Recreate database
rm data/ocean.db
npm run dev  # Start once to recreate
```

---

## Update Workflow

1. Make changes locally
2. Test with `npm run dev`
3. Push to GitHub: `git push origin main`
4. On VPS: `./deploy.sh`

---

## Admin Access

Default admin credentials:
- Phone: `01000000000`
- Password: `admin123`

**⚠️ Change these immediately after first login!**
