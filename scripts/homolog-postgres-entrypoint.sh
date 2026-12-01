#!/bin/sh
set -eu
test "${RAILWAY_ENVIRONMENT_ID:-}" = 'a85be781-cc85-4f7d-91f5-da9d00c7c417'
test "${RAILWAY_SERVICE_ID:-}" = '022ad7d8-cc13-4e2a-888b-92e59f55f1d4'
test -n "${HOMOLOG_TLS_CERT:-}"
test -n "${HOMOLOG_TLS_KEY:-}"
mkdir -p /run/homolog-tls
chmod 700 /run/homolog-tls
printf '%s\n' "$HOMOLOG_TLS_CERT" > /run/homolog-tls/server.crt
printf '%s\n' "$HOMOLOG_TLS_KEY" > /run/homolog-tls/server.key
chown -R postgres:postgres /run/homolog-tls
chmod 600 /run/homolog-tls/server.key /run/homolog-tls/server.crt
unset HOMOLOG_TLS_CERT HOMOLOG_TLS_KEY
exec /usr/local/bin/docker-entrypoint.sh postgres -c ssl=on -c ssl_cert_file=/run/homolog-tls/server.crt -c ssl_key_file=/run/homolog-tls/server.key -c max_connections=40 -c shared_buffers=64MB
