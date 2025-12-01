import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNewsTable1733065116000 implements MigrationInterface {
  name = 'AddNewsTable1733065116000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create news table
    await queryRunner.query(`
            CREATE TABLE "news" (
                "id" uuid NOT NULL,
                "title" character varying NOT NULL,
                "content" text NOT NULL,
                "authorId" uuid NOT NULL,
                "isPublished" boolean NOT NULL DEFAULT true,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_39a43dfcb6007180f04aff2357e" PRIMARY KEY ("id")
            )
        `);

    // Add foreign key constraint
    await queryRunner.query(`
            ALTER TABLE "news" 
            ADD CONSTRAINT "FK_news_author" 
            FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    // Create indexes for better query performance
    await queryRunner.query(`CREATE INDEX "IDX_news_authorId" ON "news" ("authorId")`);
    await queryRunner.query(
      `CREATE INDEX "IDX_news_isPublished" ON "news" ("isPublished")`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_news_createdAt" ON "news" ("createdAt")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_news_createdAt"`);
    await queryRunner.query(`DROP INDEX "IDX_news_isPublished"`);
    await queryRunner.query(`DROP INDEX "IDX_news_authorId"`);

    // Drop foreign key constraint
    await queryRunner.query(`ALTER TABLE "news" DROP CONSTRAINT "FK_news_author"`);

    // Drop table
    await queryRunner.query(`DROP TABLE "news"`);
  }
}
