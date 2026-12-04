import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCatalogAndStock1796349176859 implements MigrationInterface {
  name = 'AddCatalogAndStock1796349176859';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "category" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "name" character varying(300) NOT NULL, "description" character varying(500), "parentId" uuid, CONSTRAINT "UQ_5d09dec9e7a05749c4b66b0f837" UNIQUE ("name", "parentId"), CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d5456fd7e4c4866fec8ada1fa1" ON "category"  ("parentId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "stock_movement" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "articleId" uuid NOT NULL, "type" character varying(20) NOT NULL, "quantity" numeric(14,3) NOT NULL, "previousStock" numeric(14,3) NOT NULL, "resultingStock" numeric(14,3) NOT NULL, "reason" character varying(500), CONSTRAINT "PK_9fe1232f916686ae8cf00294749" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_06902aae610115a7bf3d9517c3" ON "stock_movement"  ("articleId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "article" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "sku" character varying(100) NOT NULL, "name" character varying(300) NOT NULL, "description" character varying(1000), "categoryId" uuid, "unitOfMeasure" character varying(50) NOT NULL, "costPrice" numeric(14,2) NOT NULL, "salePrice" numeric(14,2) NOT NULL, "minStock" numeric(14,3) NOT NULL DEFAULT '0', "currentStock" numeric(14,3) NOT NULL DEFAULT '0', CONSTRAINT "UQ_62f920e1650bedbe7acb5765e6c" UNIQUE ("sku"), CONSTRAINT "PK_40808690eb7b915046558c0f81b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_12824e4598ee46a0992d99ba55" ON "article"  ("categoryId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "category" ADD CONSTRAINT "FK_d5456fd7e4c4866fec8ada1fa10" FOREIGN KEY ("parentId") REFERENCES "category"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "stock_movement" ADD CONSTRAINT "FK_dd34902227ff56fe84bf3b96d93" FOREIGN KEY ("articleId") REFERENCES "article"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article" ADD CONSTRAINT "FK_12824e4598ee46a0992d99ba553" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article" DROP CONSTRAINT "FK_12824e4598ee46a0992d99ba553"`,
    );
    await queryRunner.query(
      `ALTER TABLE "stock_movement" DROP CONSTRAINT "FK_dd34902227ff56fe84bf3b96d93"`,
    );
    await queryRunner.query(
      `ALTER TABLE "category" DROP CONSTRAINT "FK_d5456fd7e4c4866fec8ada1fa10"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_12824e4598ee46a0992d99ba55"`,
    );
    await queryRunner.query(`DROP TABLE "article"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_06902aae610115a7bf3d9517c3"`,
    );
    await queryRunner.query(`DROP TABLE "stock_movement"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d5456fd7e4c4866fec8ada1fa1"`,
    );
    await queryRunner.query(`DROP TABLE "category"`);
  }
}
