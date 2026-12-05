#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="$HOME/Workspace/data/backups"
mkdir -p "$BACKUP_DIR"

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "pg_dump not installed. Install PostgreSQL client tools first." >&2
  exit 1
fi

TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
FILENAME="$BACKUP_DIR/trading-$TIMESTAMP.sql"

pg_dump --host=localhost --port=5432 --username=dev --dbname=trading > "$FILENAME"

echo "Backup complete: $FILENAME"
