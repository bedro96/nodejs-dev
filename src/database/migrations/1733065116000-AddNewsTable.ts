import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNewsTable1733065116000 implements MigrationInterface {
  name = 'AddNewsTable1733065116000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "news" ("id" uuid NOT NULL, "title" character varying NOT NULL, "content" text NOT NULL, "authorId" uuid NOT NULL, "isPublished" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_news_id" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "news" ADD CONSTRAINT "FK_news_author" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_news_authorId" ON "news" ("authorId")`);
    await queryRunner.query(`CREATE INDEX "IDX_news_isPublished" ON "news" ("isPublished")`);
    await queryRunner.query(`CREATE INDEX "IDX_news_createdAt" ON "news" ("createdAt")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_news_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_news_isPublished"`);
    await queryRunner.query(`DROP INDEX "IDX_news_authorId"`);
    await queryRunner.query(`ALTER TABLE "news" DROP CONSTRAINT "FK_news_author"`);
    await queryRunner.query(`DROP TABLE "news"`);
  }
}
