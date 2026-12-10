# Catalog seed

Fills the lookups sellers need before they can add products: categories, breeds, attributes and attribute values.

## Run on production

From the repo folder on the server, after `git pull`, `pnpm install` and `pnpm --filter server migration:run`:

```bash
pnpm --filter server seed:catalog -- --dry-run     # look first: shows what would be added, writes nothing
pnpm --filter server seed:catalog                  # add everything
pnpm --filter server seed:catalog -- --only=breeds,attributes   # only some parts (categories, breeds, attributes)
```

It reads the database from `apps/server/.env` (`DB_*`), the same as the migrations.

## What it does

- Adds only. A row that already exists (same slug or same name) is skipped and never changed, so edits made in the admin panel are kept.
- Safe to run again. The second run adds nothing.
- One transaction. If anything fails, nothing is written.
- No restart needed. The new rows show up in the admin panel and seller forms right away.

## Changing the data

Edit the files in `seed/data/`, then run the script again. It adds the new rows.

- `categories.json`: a tree of `{ "name", "children": [...] }`. Any depth.
- `breeds.json`: same shape (a breed can have `children` too). Sellers pick from all active breeds.
- `attributes.json`: `{ "name", "description", "values": [{ "name", "colorCode" }] }`. `colorCode` is optional.

Order in a file becomes the sort order. Renaming an item here adds a new row; rename existing rows in the admin panel instead.
