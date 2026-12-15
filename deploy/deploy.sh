#!/usr/bin/env bash
# Build and (re)deploy backend + frontend. Run as root from anywhere: bash deploy/deploy.sh
set -euo pipefail
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Building Spring Boot API"
cd "$REPO_DIR/backend"
mvn -q -DskipTests clean package
install -o anaverse -g anaverse -m 640 target/anaverse-api.jar /opt/anaverse/anaverse-api.jar

echo "==> Building React frontend"
cd "$REPO_DIR/frontend"
npm ci --no-audit --no-fund
npm run build
rm -rf /var/www/anaverse.new && cp -r dist /var/www/anaverse.new
rm -rf /var/www/anaverse.old && { [[ -d /var/www/anaverse ]] && mv /var/www/anaverse /var/www/anaverse.old || true; }
mv /var/www/anaverse.new /var/www/anaverse
chown -R www-data:www-data /var/www/anaverse

echo "==> Restarting API"
systemctl restart anaverse-api
for i in {1..30}; do
  if curl -fs http://127.0.0.1:8080/actuator/health >/dev/null; then echo "API is healthy."; exit 0; fi
  sleep 2
done
echo "!! API did not become healthy. Check: journalctl -u anaverse-api -n 100 --no-pager"
exit 1
