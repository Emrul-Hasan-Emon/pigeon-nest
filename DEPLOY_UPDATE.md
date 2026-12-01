# Pigeon Nest — Redeploy Guide (After Code Changes)

Use this after pushing changes to `client` (Next.js) and/or `server` (NestJS). For first-time server setup, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## 1. SSH In

```bash
ssh -i ~/.ssh/id_ed25519_racknerd emrul@198.44.22.93
cd ~/pigeon-nest
```

## 2. Pull Latest Code

```bash
git pull origin main
pnpm install
```

`pnpm install` is safe to run every time — no-op if lockfile unchanged.

## 3a. Frontend Update (`client`)

```bash
pnpm --filter client build
pm2 restart pigeon-client
```

## 3b. Backend Update (`server`)

If there are new migrations:

```bash
pnpm --filter server migration:run
```

Build and restart:

```bash
pnpm --filter server build
pm2 restart pigeon-server
```

## 3c. Both Changed

```bash
pnpm --filter server migration:run   # only if new migrations exist
pnpm --filter server build
pnpm --filter client build
pm2 restart pigeon-server
pm2 restart pigeon-client
```

## 4. Verify

```bash
pm2 list
pm2 logs pigeon-server --lines 50
pm2 logs pigeon-client --lines 50
```

```bash
curl -I https://thepigeonmarket.com
curl -I https://api.thepigeonmarket.com
```

Expect `200`/`3xx`, not `502`.

## 5. Rollback (if broken)

```bash
git log --oneline -5
git checkout <previous-good-commit>
pnpm install
pnpm --filter server build
pnpm --filter client build
pm2 restart pigeon-server
pm2 restart pigeon-client
```

If a migration broke things and needs reverting:

```bash
pnpm --filter server migration:revert
```

## Notes

- Env vars (`apps/server/.env`, `apps/client/.env.production`) are NOT in git — they persist on the server across deploys. Only edit them manually when adding/changing config.
- `pm2 save` is not needed again after a restart — only needed once after first `pm2 start`, or if you add/remove a process.
- Nginx/SSL config does not need touching for normal app updates — only when adding a new domain/subdomain.
