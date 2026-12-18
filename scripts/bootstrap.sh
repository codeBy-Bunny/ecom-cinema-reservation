
#!/bin/sh
set -eu

# Executed by sudo on Debian 13; all secrets arrive through SSH/SCP.
SRC=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
trap 'rm -f "$SRC/.deployment.env" "$SRC/.harbor-password" "$SRC/.harbor-user"' EXIT

# --------------------------------------------------
# 1. Install Docker if necessary
# --------------------------------------------------

if ! command -v docker >/dev/null 2>&1 || ! docker compose version >/dev/null 2>&1; then
  echo 'Installing Docker Engine and Compose plugin on Debian...'
  . /etc/os-release
  [ "$ID" = debian ] || { echo 'Docker installation currently supports Debian only'; exit 1; }

  apt-get update
  apt-get install -y ca-certificates curl

  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/debian/gpg \
    -o /etc/apt/keyrings/docker.asc

  chmod a+r /etc/apt/keyrings/docker.asc

  printf 'Types: deb\nURIs: https://download.docker.com/linux/debian\nSuites: %s\nComponents: stable\nArchitectures: %s\nSigned-By: /etc/apt/keyrings/docker.asc\n' \
    "$VERSION_CODENAME" "$(dpkg --print-architecture)" \
    > /etc/apt/sources.list.d/docker.sources

  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io \
    docker-buildx-plugin docker-compose-plugin
fi

systemctl enable --now docker

if ! command -v curl >/dev/null 2>&1; then
  apt-get update
  apt-get install -y curl
fi

# --------------------------------------------------
# 2. Configure Elasticsearch
# --------------------------------------------------

printf '%s\n' 'vm.max_map_count=1048576' \
  > /etc/sysctl.d/99-ecom-elasticsearch.conf

sysctl -w vm.max_map_count=1048576

# --------------------------------------------------
# 3. Copy deployment configuration
# --------------------------------------------------

install -d -m 700 /opt/ecom

install -m 600 "$SRC/.deployment.env" /opt/ecom/.env
install -m 644 "$SRC/compose.yaml" /opt/ecom/compose.yaml

# --------------------------------------------------
# 4. Authenticate to Harbor
# --------------------------------------------------

echo 'Authenticating to Harbor...'

docker login im2ag-harbor.univ-grenoble-alpes.fr \
  --username "$(cat "$SRC/.harbor-user")" \
  --password-stdin < "$SRC/.harbor-password"

cd /opt/ecom

docker compose config --quiet


# --------------------------------------------------
# 5. Pull images and optionally reset PostgreSQL
# --------------------------------------------------

echo 'Pulling all service images...'
docker compose pull

# Read RESET_DATABASE from the deployed .env file.
# The CI pipeline must write RESET_DATABASE=false or true.
RESET_DATABASE=$(
  sed -n 's/^RESET_DATABASE=//p' /opt/ecom/.env | tail -n 1
)

RESET_DATABASE="${RESET_DATABASE:-false}"

case "$RESET_DATABASE" in

  true)
    echo '======================================'
    echo 'RESET_DATABASE=true'
    echo 'Deleting existing PostgreSQL data...'
    echo '======================================'

    # Stop and remove containers belonging to ECOM.
    # Do not use -v: preserve other Docker volumes.
    docker compose down --remove-orphans

    # Delete only the PostgreSQL volume.
    docker volume rm ecom_postgres_data

    echo 'Old PostgreSQL volume deleted.'
    echo 'Liquibase will recreate the database.'

    ;;

  false)
    echo 'RESET_DATABASE=false'
    echo 'Keeping existing PostgreSQL data.'
    ;;

  *)
    echo "ERROR: Invalid RESET_DATABASE value: $RESET_DATABASE"
    echo 'Expected true or false.'
    exit 1
    ;;

esac

echo 'Starting PostgreSQL, Elasticsearch and ECOM...'
docker compose up -d




# --------------------------------------------------
# 6. Remove unused old ECOM Docker images
# --------------------------------------------------

cleanup_ecom_images() {
  echo 'Cleaning unused ECOM Docker images...'

  docker images --format '{{.Repository}}:{{.Tag}}' \
    | grep '^im2ag-harbor.univ-grenoble-alpes.fr/nanatasha/ecom:' \
    | while IFS= read -r image; do
        docker image rm "$image" 2>/dev/null || true
      done

  echo 'ECOM image cleanup completed.'
}


# --------------------------------------------------
# 7. Verify ECOM health (bypass university proxy)
# --------------------------------------------------

echo 'Checking application readiness and HTTP access on local port 8080...'

# Ensure localhost requests do not use the university HTTP proxy.
export NO_PROXY='localhost,127.0.0.1,::1'
export no_proxy="$NO_PROXY"

i=0

while [ "$i" -lt 60 ]; do

  READINESS_CODE=$(curl --noproxy '*' \
    --silent \
    --output /dev/null \
    --write-out '%{http_code}' \
    --max-time 5 \
    http://127.0.0.1:8080/management/health/readiness || true)

  HOMEPAGE_CODE=$(curl --noproxy '*' \
    --silent \
    --output /dev/null \
    --write-out '%{http_code}' \
    --max-time 5 \
    http://127.0.0.1:8080/ || true)

  echo "Attempt $((i + 1)): readiness HTTP $READINESS_CODE; homepage HTTP $HOMEPAGE_CODE"

  if [ "$READINESS_CODE" = '200' ]; then
    echo 'ECOM readiness endpoint returned HTTP 200.'
    docker compose ps
    cleanup_ecom_images
    echo 'Deployment verified. Access: http://<VM_IP>:8080/'
    exit 0
  fi

  if [ "$HOMEPAGE_CODE" = '200' ]; then
    echo "WARNING: ECOM homepage returned HTTP 200, but readiness returned HTTP $READINESS_CODE."
    echo 'The web application is reachable; verify backend dependencies if readiness remains non-200.'
    docker compose ps
    cleanup_ecom_images
    echo 'Deployment web-access check passed. Access: http://<VM_IP>:8080/'
    exit 0
  fi

  i=$((i + 1))
  sleep 5

done

# --------------------------------------------------
# 8. Show diagnostics if deployment fails
# --------------------------------------------------

echo 'Neither ECOM readiness nor homepage returned HTTP 200.'
echo 'Recent container status and logs:'

docker compose ps || true
docker compose logs --tail=80 app db elasticsearch || true

exit 1
