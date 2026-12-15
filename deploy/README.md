# Ubuntu deployment

This deployment runs the Next.js site, ASP.NET Core API, PostgreSQL 17 and Caddy
with Docker Compose. Only Caddy publishes ports 80 and 443; PostgreSQL and the
API remain on a private Docker network. The frontend remains compatible with
the existing GitHub Pages static-export build.

## 1. Prepare Ubuntu

Install Docker Engine and the Docker Compose plugin using Docker's official
Ubuntu instructions. Confirm both commands work:

```bash
docker --version
docker compose version
```

Allow inbound TCP ports 80 and 443 in the Ubuntu firewall and any router or
cloud firewall. Do not expose PostgreSQL port 5432 to the internet.

## 2. Copy the project and configure it

Copy/clone the repository to Ubuntu, then from its root:

```bash
cd deploy
cp .env.example .env
chmod 600 .env
openssl rand -hex 32
```

Edit `.env`:

- Set `POSTGRES_PASSWORD` and `APP_DB_PASSWORD` to different generated values.
- Set `PUBLIC_ORIGIN` to the exact browser origin, without a trailing slash or
  `/api`. For LAN testing, use `http://<ubuntu-lan-ip>`.
- Keep `SITE_ADDRESS=:80` for LAN-only HTTP testing. For a public site, point
  the domain's DNS A/AAAA records to Ubuntu and set `SITE_ADDRESS` to the
  domain. Caddy will obtain and renew its HTTPS certificate automatically;
  public DNS and inbound ports 80/443 must work.
- Add Cloudinary values if image uploads are needed.

The Compose network uses `172.30.0.0/24` so the API can trust only Caddy's
forwarded headers. If that subnet conflicts with another Docker or host
network, change the network subnet and update both the Caddy/ API addresses
and `ReverseProxy__KnownProxyIp` in `compose.yml`.

## 3. Transfer the existing PostgreSQL database

Create a custom-format dump from the Windows machine where the current database
is running. Use the actual database, username and port from your local
connection string; do not put the database password in the command:

```powershell
pg_dump --host localhost --port 5432 --username YOUR_LOCAL_DB_USER `
  --dbname YOUR_LOCAL_DB_NAME --format=custom --file .\hotel.dump
```

If `pg_dump` is not on `PATH`, run it from the PostgreSQL `bin` directory. Keep
the dump private; it contains guest and booking data. Transfer it securely to
Ubuntu, for example from PowerShell:

```powershell
scp .\hotel.dump YOUR_UBUNTU_USER@YOUR_UBUNTU_HOST:/tmp/hotel.dump
```

On Ubuntu, start only PostgreSQL, copy the dump into its container, and restore
it as the application role. Do this before starting the API:

```bash
cd /path/to/web_khach_san_ht/deploy
docker compose up -d db
docker compose cp /tmp/hotel.dump db:/tmp/hotel.dump
docker compose exec -T db sh -lc \
  'pg_restore --username "$POSTGRES_USER" --dbname "$APP_DB_NAME" --clean --if-exists --no-owner --no-acl --role="$APP_DB_USER" /tmp/hotel.dump'
docker compose exec -T db rm -f /tmp/hotel.dump
rm -f /tmp/hotel.dump
```

When prompted for the local PostgreSQL password on Windows, enter it securely.
The target database and application role are created by the PostgreSQL init
script on the first start. The `postgres_data` volume is persistent; changing
database credentials in `.env` later does not change credentials already
stored in that volume.

If you are starting with an empty database instead of restoring a dump, set
`APPLY_MIGRATIONS_ON_STARTUP=true` before starting the API so EF Core creates
the schema. After a successful migration, set it back to `false`. Migrations
create the schema only: production startup does not seed demo rooms, roles or
users. Provision real hotel inventory and an administrator securely before
opening a fresh installation to users.

## 4. Start and check the application

From `deploy/`:

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 api frontend caddy
```

For an empty database, enable migrations in `.env` before `up`. For a restored
database, the existing migration history is preserved by `pg_dump`; only enable
migrations when intentionally applying a pending schema change. Run one API
instance while applying migrations.

Visit `http://<ubuntu-lan-ip>` for LAN testing, or `https://<domain>` once DNS
and firewall rules are ready. If Cloudflare is added later, use a supported
HTTPS mode and keep ports 80/443 directed to Caddy.

## 5. Routine operations

Rebuild after code changes:

```bash
docker compose up -d --build
```

Back up the live database to a file on the Ubuntu host:

```bash
docker compose exec -T db sh -lc \
  'pg_dump --username "$POSTGRES_USER" --dbname "$APP_DB_NAME" --format=custom' \
  > hotel-$(date +%F).dump
chmod 600 hotel-*.dump
```

Copy backups to separate protected storage. A Docker volume is persistence,
not a backup. Test restores periodically before relying on backups.

To inspect logs:

```bash
docker compose logs -f api
docker compose logs -f caddy
```

To stop services without deleting database or Caddy data:

```bash
docker compose down
```

Do not use `docker compose down -v` unless you intentionally want to delete all
persistent database and Caddy data.
