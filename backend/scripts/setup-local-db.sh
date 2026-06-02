#!/usr/bin/env bash
set -euo pipefail

DB_USER="${DB_USER:-traffic}"
DB_PASSWORD="${DB_PASSWORD:-traffic}"
DB_NAME="${DB_NAME:-traffic_db}"
PSQL="${PSQL:-psql}"

echo "Creating PostgreSQL user and database..."
echo "User: $DB_USER"
echo "Database: $DB_NAME"

$PSQL postgres <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$DB_USER') THEN
    CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
  END IF;
END
\$\$;

SELECT 'CREATE DATABASE $DB_NAME OWNER $DB_USER'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '$DB_NAME')\gexec

GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
SQL

$PSQL "$DB_NAME" <<SQL
GRANT ALL ON SCHEMA public TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
SQL

echo "Done. You can now run: npm run seed && npm run dev"
