#!/bin/sh
set -eu

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    --set=app_db_name="$APP_DB_NAME" \
    --set=app_db_user="$APP_DB_USER" \
    --set=app_db_password="$APP_DB_PASSWORD" <<'SQL'
CREATE ROLE :"app_db_user" LOGIN PASSWORD :'app_db_password';
CREATE DATABASE :"app_db_name" OWNER :"app_db_user";
SQL
