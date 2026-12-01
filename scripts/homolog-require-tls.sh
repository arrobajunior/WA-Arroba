#!/bin/sh
set -eu
# Host clients must use TLS. Local Unix-socket administration remains local.
sed -i 's/^host[[:space:]]/hostssl /' "$PGDATA/pg_hba.conf"
