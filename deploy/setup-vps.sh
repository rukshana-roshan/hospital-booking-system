#!/usr/bin/env bash
# One-time setup for a fresh Hostinger VPS (Ubuntu 22.04 / 24.04).
# Usage (as root):  bash deploy/setup-vps.sh your-domain.lk you@email.com
set -euo pipefail
DOMAIN="${1:?Usage: setup-vps.sh <domain> <email-for-ssl>}"
EMAIL="${2:?Usage: setup-vps.sh <domain> <email-for-ssl>}"
[[ $EUID -eq 0 ]] || { echo "Run as root (sudo -i)"; exit 1; }
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Installing packages (Java 17, Maven, MySQL, Nginx, Node 20, Certbot)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y ca-certificates curl gnupg ufw openjdk-17-jdk-headless maven mysql-server nginx certbot python3-certbot-nginx
if ! command -v node >/dev/null || [[ "$(node -v | cut -c2- | cut -d. -f1)" -lt 18 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

echo "==> Swap (helps Maven builds on small VPS plans)"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Firewall"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

echo "==> MySQL database and user"
systemctl enable --now mysql
DB_PASS="$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-24)"
mysql <<SQL
CREATE DATABASE IF NOT EXISTS anaverse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'anaverse'@'localhost' IDENTIFIED BY '${DB_PASS}';
ALTER USER 'anaverse'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON anaverse.* TO 'anaverse'@'localhost';
FLUSH PRIVILEGES;
SQL

echo "==> App user, folders and secrets"
id anaverse >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin anaverse
mkdir -p /opt/anaverse /var/www/anaverse /etc/anaverse /var/backups/anaverse
chown anaverse:anaverse /opt/anaverse
ADMIN_PASS="$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-16)Aa1"
if [[ ! -f /etc/anaverse/anaverse.env ]]; then
cat > /etc/anaverse/anaverse.env <<ENV
DB_URL=jdbc:mysql://localhost:3306/anaverse?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Colombo&characterEncoding=UTF-8
DB_USERNAME=anaverse
DB_PASSWORD=${DB_PASS}
JWT_SECRET=$(openssl rand -hex 48)
JWT_EXPIRY_HOURS=12
COOKIE_SECURE=true
CORS_ORIGINS=https://${DOMAIN},https://www.${DOMAIN}
SEED_DEMO_DATA=true
ADMIN_EMAIL=admin@${DOMAIN}
ADMIN_PASSWORD=${ADMIN_PASS}
PUBLIC_URL=https://${DOMAIN}
# Card payments: keep "test" until your PayHere merchant account is approved, then set
# PAYMENT_PROVIDER=payhere, the two PAYHERE_ values, PAYHERE_SANDBOX=false, and restart the API.
PAYMENT_PROVIDER=test
PAYHERE_MERCHANT_ID=
PAYHERE_MERCHANT_SECRET=
PAYHERE_SANDBOX=true
PAYMENT_HOLD_MINUTES=15
ENV
else
  # keep existing secrets, only refresh the DB password we just set
  sed -i "s|^DB_PASSWORD=.*|DB_PASSWORD=${DB_PASS}|" /etc/anaverse/anaverse.env
  ADMIN_PASS="(unchanged — see /etc/anaverse/anaverse.env)"
fi
chmod 600 /etc/anaverse/anaverse.env

echo "==> Nginx and systemd"
sed "s/YOUR_DOMAIN/${DOMAIN}/g" "$REPO_DIR/deploy/nginx-anaverse.conf" > /etc/nginx/sites-available/anaverse
ln -sf /etc/nginx/sites-available/anaverse /etc/nginx/sites-enabled/anaverse
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
cp "$REPO_DIR/deploy/anaverse-api.service" /etc/systemd/system/anaverse-api.service
systemctl daemon-reload
systemctl enable anaverse-api

echo "==> Nightly database backup (02:30, keeps 14 days)"
cat > /etc/cron.d/anaverse-backup <<CRON
30 2 * * * root mysqldump --single-transaction anaverse | gzip > /var/backups/anaverse/anaverse-\$(date +\%F).sql.gz && find /var/backups/anaverse -name '*.sql.gz' -mtime +14 -delete
CRON

echo "==> First build and deploy"
bash "$REPO_DIR/deploy/deploy.sh"

echo "==> HTTPS certificate (needs DNS A records for ${DOMAIN} and www.${DOMAIN} pointing here)"
if certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" -m "$EMAIL" --agree-tos --redirect -n; then
  echo "HTTPS enabled."
else
  echo "!! Certbot failed (DNS may not have propagated yet). Re-run later:"
  echo "   certbot --nginx -d $DOMAIN -d www.$DOMAIN -m $EMAIL --agree-tos --redirect"
fi

cat <<DONE

============================================================
 Anaverse Healthcare is installed.
 Site:          https://${DOMAIN}
 Admin login:   admin@${DOMAIN}
 Admin password: ${ADMIN_PASS}
 (also stored in /etc/anaverse/anaverse.env — change it after first login)
============================================================
DONE
