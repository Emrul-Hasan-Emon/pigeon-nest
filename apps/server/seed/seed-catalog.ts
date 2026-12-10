/**
 * Fills the catalog lookups: categories, breeds, attributes and attribute values.
 *
 *   pnpm --filter server seed:catalog                 all four
 *   pnpm --filter server seed:catalog -- --only=breeds,attributes
 *   pnpm --filter server seed:catalog -- --dry-run    show what would be added, write nothing
 *
 * Safe to run again: a row whose slug (or, for values, name) already exists is skipped and never changed, so edits
 * made in the admin panel are kept. Everything runs in one transaction; if anything fails, nothing is written.
 * The data lives in seed/data/*.json. Edit those files, then run this again to add the new rows.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { EntityManager } from 'typeorm';
import dataSource from '../src/database/config/data-source';
import { slugify } from '../src/shared/utils/slugify.util';

interface Node {
  name: string;
  description?: string;
  children?: Node[];
}
interface AttributeItem {
  name: string;
  description?: string;
  values: { name: string; colorCode?: string }[];
}
type Tally = { created: number; skipped: number };

const SECTIONS = ['categories', 'breeds', 'attributes'] as const;
type Section = (typeof SECTIONS)[number];

const load = <T>(file: string): T => JSON.parse(readFileSync(join(__dirname, 'data', file), 'utf8')) as T;
const q = <T = any>(m: EntityManager, sql: string, params: unknown[] = []) => m.query(sql, params) as Promise<T[]>;

/** Categories and breeds: a tree of name/children, keyed by slug and unique by name. */
async function seedTree(m: EntityManager, table: 'category' | 'breed', nodes: Node[], tally: Tally) {
  const walk = async (list: Node[], parentId: number | null) => {
    for (const [index, node] of list.entries()) {
      const slug = slugify(node.name);
      const found = await q<{ id: number }>(m, `SELECT id FROM "${table}" WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1`, [slug, node.name]);
      let id: number;
      if (found.length > 0) {
        id = found[0].id;
        tally.skipped++;
      } else {
        const row = await q<{ id: number }>(
          m,
          `INSERT INTO "${table}" ("name", "slug", "description", "parentId", "sortOrder", "isActive") VALUES ($1, $2, $3, $4, $5, true) RETURNING id`,
          [node.name, slug, node.description ?? null, parentId, index],
        );
        id = row[0].id;
        tally.created++;
      }
      if (node.children?.length) await walk(node.children, id);
    }
  };
  await walk(nodes, null);
}

async function seedAttributes(m: EntityManager, items: AttributeItem[], attributes: Tally, values: Tally) {
  for (const item of items) {
    const slug = slugify(item.name);
    const found = await q<{ id: number }>(m, `SELECT id FROM "attribute" WHERE slug = $1 OR lower(name) = lower($2) LIMIT 1`, [slug, item.name]);
    let attributeId: number;
    if (found.length > 0) {
      attributeId = found[0].id;
      attributes.skipped++;
    } else {
      const row = await q<{ id: number }>(m, `INSERT INTO "attribute" ("name", "slug", "description", "isActive") VALUES ($1, $2, $3, true) RETURNING id`, [item.name, slug, item.description ?? null]);
      attributeId = row[0].id;
      attributes.created++;
    }
    for (const [index, value] of item.values.entries()) {
      const exists = await q(m, `SELECT 1 FROM "attribute_value" WHERE "attributeId" = $1 AND lower(name) = lower($2) LIMIT 1`, [attributeId, value.name]);
      if (exists.length > 0) {
        values.skipped++;
        continue;
      }
      await q(m, `INSERT INTO "attribute_value" ("attributeId", "name", "colorCode", "sortOrder", "isActive") VALUES ($1, $2, $3, $4, true)`, [attributeId, value.name, value.colorCode ?? null, index]);
      values.created++;
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const onlyArg = args.find((a) => a.startsWith('--only='));
  const only = onlyArg ? (onlyArg.slice('--only='.length).split(',').map((s) => s.trim()) as Section[]) : [...SECTIONS];
  const bad = only.filter((s) => !SECTIONS.includes(s));
  if (bad.length) throw new Error(`Unknown section: ${bad.join(', ')}. Use: ${SECTIONS.join(', ')}`);

  const categories: Tally = { created: 0, skipped: 0 };
  const breeds: Tally = { created: 0, skipped: 0 };
  const attributes: Tally = { created: 0, skipped: 0 };
  const values: Tally = { created: 0, skipped: 0 };

  dataSource.setOptions({ logging: false });
  await dataSource.initialize();
  console.log(`Database: ${String(dataSource.options.database)}${dryRun ? '  (dry run, nothing will be written)' : ''}`);
  try {
    await dataSource.transaction(async (m) => {
      if (only.includes('categories')) await seedTree(m, 'category', load<Node[]>('categories.json'), categories);
      if (only.includes('breeds')) await seedTree(m, 'breed', load<Node[]>('breeds.json'), breeds);
      if (only.includes('attributes')) await seedAttributes(m, load<AttributeItem[]>('attributes.json'), attributes, values);
      if (dryRun) throw new DryRun();
    });
  } catch (e) {
    if (!(e instanceof DryRun)) throw e;
  } finally {
    await dataSource.destroy();
  }

  const line = (label: string, t: Tally) => console.log(`${label.padEnd(18)} ${dryRun ? 'would add' : 'added'} ${String(t.created).padStart(4)}   already there ${String(t.skipped).padStart(4)}`);
  if (only.includes('categories')) line('Categories', categories);
  if (only.includes('breeds')) line('Breeds', breeds);
  if (only.includes('attributes')) {
    line('Attributes', attributes);
    line('Attribute values', values);
  }
}

class DryRun extends Error {}

main().catch((e) => {
  console.error('Seed failed, nothing was written.\n', e instanceof Error ? e.message : e);
  process.exit(1);
});
