#!/bin/bash
# Fills dropped_in_empty with empty tables the app's account can read.
set -euo pipefail
mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" -e "CREATE DATABASE dropped_in_empty"
mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" dropped_in_empty < /docker-entrypoint-initdb.d/01-schema.sql
mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" -e "GRANT SELECT ON dropped_in_empty.* TO '$APP_DB_USER'@'%'"
