import { MigrationInterface, QueryRunner } from 'typeorm';

// A managed list of breeds. Sellers pick one instead of typing it.
//  - breed: the list (name, slug, sortOrder, isActive).
//  - seller_product.breedId: the pick. seller_product.breed stays as a name snapshot.
// Breeds sellers already typed become list rows, and their products are linked to them.
export class BreedList1798100000000 implements MigrationInterface {
  name = 'BreedList1798100000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE "breed" (
        "id" SERIAL NOT NULL,
        "createdBy" integer, "creatorType" character varying, "creatorName" character varying,
        "updatedBy" integer, "updaterType" character varying, "updaterName" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "deletedAt" TIMESTAMP,
        "name" character varying(120) NOT NULL,
        "slug" character varying NOT NULL,
        "description" text,
        "sortOrder" integer NOT NULL DEFAULT 0,
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_breed" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_breed_slug" UNIQUE ("slug")
      )`);
    await q.query(`ALTER TABLE "seller_product" ADD "breedId" integer`);
    await q.query(`CREATE INDEX "IDX_seller_product_breedId" ON "seller_product" ("breedId")`);
    await q.query(
      `ALTER TABLE "seller_product" ADD CONSTRAINT "FK_seller_product_breed" FOREIGN KEY ("breedId") REFERENCES "breed"("id") ON DELETE SET NULL`,
    );

    // Breeds already typed by sellers: one row per name, ignoring case and spacing.
    await q.query(`
      INSERT INTO "breed" ("name", "slug")
      SELECT MIN(trim("breed")), regexp_replace(lower(trim(MIN("breed"))), '[^a-z0-9]+', '-', 'g')
      FROM "seller_product"
      WHERE "breed" IS NOT NULL AND trim("breed") <> ''
      GROUP BY lower(trim("breed"))
      ON CONFLICT ("slug") DO NOTHING`);
    await q.query(`
      UPDATE "seller_product" p SET "breedId" = b."id", "breed" = b."name"
      FROM "breed" b
      WHERE p."breed" IS NOT NULL AND lower(trim(p."breed")) = lower(b."name")`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "seller_product" DROP CONSTRAINT "FK_seller_product_breed"`);
    await q.query(`DROP INDEX "IDX_seller_product_breedId"`);
    await q.query(`ALTER TABLE "seller_product" DROP COLUMN "breedId"`);
    await q.query(`DROP TABLE "breed"`);
  }
}
