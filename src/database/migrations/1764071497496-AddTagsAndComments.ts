import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTagsAndComments1764071497496 implements MigrationInterface {
  name = 'AddTagsAndComments1764071497496';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create tags table
    await queryRunner.query(`
            CREATE TABLE "tags" (
                "id" uuid NOT NULL,
                "name" character varying NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_d90243459a697eadb8ad56e9092" UNIQUE ("name"),
                CONSTRAINT "PK_e7dc17249a1148a1970748eda99" PRIMARY KEY ("id")
            )
        `);

    // Create blog_tags junction table
    await queryRunner.query(`
            CREATE TABLE "blog_tags" (
                "blogId" uuid NOT NULL,
                "tagId" uuid NOT NULL,
                CONSTRAINT "PK_blog_tags" PRIMARY KEY ("blogId", "tagId")
            )
        `);

    // Create comments table
    await queryRunner.query(`
            CREATE TABLE "comments" (
                "id" uuid NOT NULL,
                "content" text NOT NULL,
                "blogId" uuid NOT NULL,
                "authorId" uuid NOT NULL,
                "parentId" uuid,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_8bf68bc960f2b69e818bdb90dcb" PRIMARY KEY ("id")
            )
        `);

    // Add foreign key constraints
    await queryRunner.query(`
            ALTER TABLE "blog_tags" 
            ADD CONSTRAINT "FK_blog_tags_blog" 
            FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
            ALTER TABLE "blog_tags" 
            ADD CONSTRAINT "FK_blog_tags_tag" 
            FOREIGN KEY ("tagId") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
            ALTER TABLE "comments" 
            ADD CONSTRAINT "FK_comments_blog" 
            FOREIGN KEY ("blogId") REFERENCES "blogs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
            ALTER TABLE "comments" 
            ADD CONSTRAINT "FK_comments_author" 
            FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
            ALTER TABLE "comments" 
            ADD CONSTRAINT "FK_comments_parent" 
            FOREIGN KEY ("parentId") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    // Create indexes for better query performance
    await queryRunner.query(`CREATE INDEX "IDX_blog_tags_blogId" ON "blog_tags" ("blogId")`);
    await queryRunner.query(`CREATE INDEX "IDX_blog_tags_tagId" ON "blog_tags" ("tagId")`);
    await queryRunner.query(`CREATE INDEX "IDX_comments_blogId" ON "comments" ("blogId")`);
    await queryRunner.query(`CREATE INDEX "IDX_comments_parentId" ON "comments" ("parentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_tags_name" ON "tags" ("name")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_tags_name"`);
    await queryRunner.query(`DROP INDEX "IDX_comments_parentId"`);
    await queryRunner.query(`DROP INDEX "IDX_comments_blogId"`);
    await queryRunner.query(`DROP INDEX "IDX_blog_tags_tagId"`);
    await queryRunner.query(`DROP INDEX "IDX_blog_tags_blogId"`);

    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_parent"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_author"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_blog"`);
    await queryRunner.query(`ALTER TABLE "blog_tags" DROP CONSTRAINT "FK_blog_tags_tag"`);
    await queryRunner.query(`ALTER TABLE "blog_tags" DROP CONSTRAINT "FK_blog_tags_blog"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP TABLE "blog_tags"`);
    await queryRunner.query(`DROP TABLE "tags"`);
  }
}
