# Ubuntu deployment

This deployment runs the Next.js site, ASP.NET Core API and Caddy with Docker
Compose. PostgreSQL is hosted by Supabase; the API connects to it over TLS.
Only Caddy publishes ports 80 and 443. The frontend remains compatible with
the existing GitHub Pages static-export build.

## 1. Prepare Ubuntu

Install Docker Engine and the Docker Compose plugin using Docker's official
Ubuntu instructions. Confirm both commands work:

```bash
docker --version
docker compose version
```

Allow inbound TCP ports 80 and 443 in the Ubuntu firewall and any router or
cloud firewall. Do not expose a PostgreSQL port from the Ubuntu VM.

## 2. Copy the project and configure it

Copy/clone the repository to Ubuntu, then from its root:

```bash
cd deploy
cp .env.example .env
chmod 600 .env
```

Create a Supabase project in a region close to the Ubuntu VM. Generate a
database password with `openssl rand -hex 32` and set it when creating the
project; this avoids special-character parsing in Compose. Keep it private.
In the Supabase dashboard, open
**Connect**, select **Session pooler**, then copy the connection details into
`deploy/.env`:

- `SUPABASE_DB_HOST`: the pooler host.
- `SUPABASE_DB_PORT`: the port shown for Session pooler (usually `5432`).
- `SUPABASE_DB_NAME`: the database name shown (usually `postgres`).
- `SUPABASE_DB_USER`: the complete pooler username shown (often
  `postgres.<project-ref>`).
- `SUPABASE_DB_PASSWORD`: the Supabase database password.

Use the **Session pooler**, not the Transaction pooler: the API is a persistent
ASP.NET Core service and the VM may have IPv4-only outbound networking. The
Compose file enforces TLS with `SSL Mode=Require`.

Also edit:

- Set `PUBLIC_ORIGIN` to the exact browser origin, without a trailing slash or
  `/api`. For LAN testing, use `http://<ubuntu-lan-ip>`.
- Keep `SITE_ADDRESS=:80` for LAN-only HTTP testing. For a public site, point
  the domain's DNS A/AAAA records to Ubuntu and set `SITE_ADDRESS` to the
  domain. Caddy will obtain and renew its HTTPS certificate automatically;
  public DNS and inbound ports 80/443 must work.
- Add Cloudinary values if image uploads are needed.

The repository's `.env.example` contains placeholders only. Never commit
`deploy/.env` or paste database credentials into chat.

If you already started the PostgreSQL container from the earlier deployment
configuration, keep it as a temporary fallback until the Supabase database is
verified. After updating the repository and `.env`, stop the old stack with
`sudo docker compose down --remove-orphans`; do not add `-v`.

The Compose network uses `172.30.0.0/24` so the API can trust only Caddy's
forwarded headers. If that subnet conflicts with another Docker or host
network, change the network subnet and update both the Caddy/ API addresses
and `ReverseProxy__KnownProxyIp` in `compose.yml`.

## 3. Transfer the existing PostgreSQL database to Supabase

Create a custom-format dump on the Windows machine where the current PostgreSQL
database is running. Use its actual database name and username; do not put the
local database password in the command:

```powershell
pg_dump --host localhost --port 5432 --username YOUR_LOCAL_DB_USER `
  --dbname YOUR_LOCAL_DB_NAME --format=custom --file .\hotel.dump
```

If `pg_dump` is not on `PATH`, run it from the PostgreSQL `bin` directory.
Keep the dump private; it contains guest and booking data. Do not put it in the
Git repository.

Restore the dump to the Supabase project from Windows using the **Session
pooler** host and username from Supabase **Connect**:

```powershell
pg_restore --verbose --no-owner --no-acl --clean --if-exists `
  --host YOUR_SUPABASE_HOST --port YOUR_SUPABASE_PORT `
  --username YOUR_SUPABASE_USER --dbname YOUR_SUPABASE_DB `
  --password .\hotel.dump
```

Enter the Supabase database password when prompted. Restore into a new project
or a database with no application data; `--clean` removes matching objects in
the target database. PostgreSQL server roles are not migrated; the hotel's
application users are stored in database tables and are included in the dump.
Keep the Windows dump until the deployed website and data have been checked.

The dump includes the EF migration history. Set
`APPLY_MIGRATIONS_ON_STARTUP=true` for the first API startup so any pending
migrations are applied, then set it back to `false`. If starting with an empty
Supabase database instead of restoring a dump, migrations create the schema
only; production does not seed demo rooms, roles or users. Provision real hotel
inventory and an administrator securely before opening a fresh installation
to users.

## 4. Start and check the application

After the Supabase restore succeeds, update the VM's code and configure it:

```bash
cd ~/Desktop/web_khach_san_ht
git pull origin main
cd deploy
```

Update `.env` with the Supabase connection details and set
`APPLY_MIGRATIONS_ON_STARTUP=true` for the first API startup. Then from
`deploy/` run:

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 api frontend caddy
```

For the first run, enable migrations in `.env` before `up`; turn the setting
off again after the API starts successfully. Run only one API instance while
applying migrations.

Visit `http://<ubuntu-lan-ip>` for LAN testing, or `https://<domain>` once DNS
and firewall rules are ready. If Cloudflare is added later, use a supported
HTTPS mode and keep ports 80/443 directed to Caddy.

## 5. Routine operations

Rebuild after code changes:

```bash
docker compose up -d --build
```

Back up the live database using `pg_dump` from a machine that can reach the
Supabase endpoint. Use the Supabase database host, username, database and port:

```powershell
pg_dump --host YOUR_SUPABASE_HOST --port YOUR_SUPABASE_PORT `
  --username YOUR_SUPABASE_USER --dbname YOUR_SUPABASE_DB `
  --format=custom --file .\hotel-backup.dump
```

Enter the database password when prompted. Follow the backup retention and
point-in-time recovery options available for your Supabase plan, and keep
separate protected backups. Test restores periodically.

To inspect logs:

```bash
docker compose logs -f api
docker compose logs -f caddy
```

To stop the web services without affecting the Supabase database:

```bash
docker compose down
```

Do not put the Supabase database password in frontend variables or source
control. Supabase manages the database; Docker on Ubuntu runs only the web
services and reverse proxy.
