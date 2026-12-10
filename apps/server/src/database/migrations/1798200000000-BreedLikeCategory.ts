import { MigrationInterface, QueryRunner } from 'typeorm';

// Breeds get the same fields as categories: image, parent, and a longer name.
export class BreedLikeCategory1798200000000 implements MigrationInterface {
  name = 'BreedLikeCategory1798200000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "breed" ADD "imageUrl" character varying`);
    await q.query(`ALTER TABLE "breed" ADD "imagePath" character varying`);
    await q.query(`ALTER TABLE "breed" ADD "parentId" integer`);
    await q.query(`ALTER TABLE "breed" ALTER COLUMN "name" TYPE character varying(255)`);
    await q.query(`CREATE INDEX "IDX_breed_parentId" ON "breed" ("parentId")`);
    await q.query(
      `ALTER TABLE "breed" ADD CONSTRAINT "FK_breed_parent" FOREIGN KEY ("parentId") REFERENCES "breed"("id") ON DELETE SET NULL`,
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE "breed" DROP CONSTRAINT "FK_breed_parent"`);
    await q.query(`DROP INDEX "IDX_breed_parentId"`);
    await q.query(`ALTER TABLE "breed" DROP COLUMN "parentId"`);
    await q.query(`ALTER TABLE "breed" DROP COLUMN "imagePath"`);
    await q.query(`ALTER TABLE "breed" DROP COLUMN "imageUrl"`);
  }
}
