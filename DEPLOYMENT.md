# Pigeon Nest — Production Deployment Guide (RackNerd VPS)

Full guide to deploy this monorepo (`client` Next.js + `server` NestJS) from scratch on a fresh RackNerd VPS.

## Server Info

- Provider: RackNerd
- IP: `198.44.22.93`
- OS: Ubuntu 24.04 64-bit
- Domain: `thepigeonmarket.com` (DNS on Cloudflare)
- SSH user: `emrul` (sudo, key-only auth)

## 1. Server Access Setup

Root login comes from RackNerd ctrl panel (ctrl.racknerd.com → Virtual Servers → Manage → Reset Root Password).

```bash
ssh root@198.44.22.93
```

### Create sudo user + SSH key auth

On your Mac:

```bash
ssh-keygen -t ed25519 -C "emrul@racknerd" -f ~/.ssh/id_ed25519_racknerd
```

On the server (as root):

```bash
adduser emrul
usermod -aG sudo emrul
```

Back on Mac:

```bash
ssh-copy-id -i ~/.ssh/id_ed25519_racknerd.pub emrul@198.44.22.93
```

Test before locking anything down:

```bash
ssh -i ~/.ssh/id_ed25519_racknerd emrul@198.44.22.93
sudo whoami   # must print "root"
```

### Harden SSH

Edit `/etc/ssh/sshd_config`:

```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers emrul
```

```bash
sudo systemctl restart ssh   # service is "ssh" on Ubuntu 24.04, not "sshd"
```

Open a **new** terminal tab (keep the old root/emrul session open) and confirm `ssh -i ~/.ssh/id_ed25519_racknerd emrul@198.44.22.93` + `sudo whoami` still works before closing anything.

### Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

## 2. Install Runtime

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y libatomic1   # required, or node fails: "libatomic.so.1: cannot open shared object file"
```

### Node via nvm

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install --lts
```

### pnpm via corepack

```bash
corepack enable
corepack prepare pnpm@12.15.0 --activate
```

### PM2

```bash
npm install -g pm2
pm2 startup   # run the sudo command it prints
```

## 3. Database (native Postgres, no Docker)

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
```

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE pigeon_nest;
CREATE USER pigeon_user WITH ENCRYPTED PASSWORD 'strong_password_here';
GRANT ALL PRIVILEGES ON DATABASE pigeon_nest TO pigeon_user;
ALTER DATABASE pigeon_nest OWNER TO pigeon_user;
\q
```

Postgres listens on localhost only — never expose port 5432 to the internet. To inspect the DB from your Mac (TablePlus/DBeaver/psql), tunnel instead:

```bash
ssh -L 5433:localhost:5432 -i ~/.ssh/id_ed25519_racknerd emrul@198.44.22.93
```

Connect locally to `localhost:5433`, db `pigeon_nest`, user `pigeon_user`.

## 4. GitHub Deploy Key (private repo)

```bash
ssh-keygen -t ed25519 -C "pigeon-nest-deploy" -f ~/.ssh/id_ed25519_github -N ""
cat ~/.ssh/id_ed25519_github.pub
```

Add that public key to GitHub repo → Settings → Deploy keys (read-only is enough).

`~/.ssh/config` on the server:

```
Host github.com
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_github
```

## 5. Clone + Install

```bash
git clone git@github.com:<org>/pigeon-nest.git ~/pigeon-nest
cd ~/pigeon-nest
pnpm install
```

## 6. Environment Files

`apps/server/.env` — **var names must match `apps/server/src/database/config/data-source.ts`**, i.e. `DB_*`, not `DATABASE_*`:

```
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=pigeon_user
DB_PASSWORD=strong_password_here
DB_NAME=pigeon_nest
CORS_ORIGIN=https://thepigeonmarket.com
```

`apps/client/.env.production`:

```
NEXT_PUBLIC_API_URL=https://api.thepigeonmarket.com
```

## 7. Build, Migrate, Run

```bash
pnpm --filter server migration:run
pnpm --filter server build
pnpm --filter client build

pm2 start "pnpm --filter server start:prod" --name pigeon-server
pm2 start "pnpm --filter client start" --name pigeon-client
pm2 save
```

Server runs on port `4000`, client on port `3000` (Next.js default).

## 8. DNS (Cloudflare)

Proxy status: **DNS only** (grey cloud), at least until certs are issued.

```
Type: A   Name: @      Content: 198.44.22.93
Type: A   Name: www    Content: 198.44.22.93
Type: A   Name: api    Content: 198.44.22.93
```

## 9. Nginx Reverse Proxy

```bash
sudo apt install -y nginx
```

`/etc/nginx/sites-available/pigeon-client`:

```nginx
server {
    listen 80;
    server_name thepigeonmarket.com www.thepigeonmarket.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

`/etc/nginx/sites-available/pigeon-api`:

```nginx
server {
    listen 80;
    server_name api.thepigeonmarket.com;
    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/pigeon-client /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/pigeon-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 10. SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d thepigeonmarket.com -d www.thepigeonmarket.com -d api.thepigeonmarket.com
```

Auto-renewal is installed by certbot automatically. Verify with:

```bash
systemctl list-timers | grep certbot
```

### Common certbot failures

- `Timeout during connect (likely firewall problem)` → DNS A record points to wrong IP, or port 80 blocked.
- `DNS problem: NXDOMAIN` → missing A record for that subdomain in Cloudflare.
- `502 Bad Gateway` on `curl -I http://domain` → app not running on the proxied port; check `pm2 list` and `pm2 logs <name>`.

## 11. Verify

```bash
curl -I https://thepigeonmarket.com
curl -I https://www.thepigeonmarket.com
curl -I https://api.thepigeonmarket.com
```

All should return `200`/`3xx`.

See [DEPLOY_UPDATE.md](./DEPLOY_UPDATE.md) for redeploying after code changes.
