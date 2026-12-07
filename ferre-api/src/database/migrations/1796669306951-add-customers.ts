import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCustomers1796669306951 implements MigrationInterface {
  name = 'AddCustomers1796669306951';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "customer" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "name" character varying(300) NOT NULL, "documentType" character varying(10) NOT NULL DEFAULT 'CI', "documentNumber" character varying(50), "email" character varying(254), "phone" character varying(50), "address" character varying(500), "city" character varying(100), "notes" character varying(1000), CONSTRAINT "PK_a7a13f4cacb744524e44dfdad32" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_customer_document_number_active" ON "customer"  ("documentNumber") WHERE "documentNumber" IS NOT NULL AND "deletedAt" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "stock_movement" ADD "customerId" uuid`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_33abb1cdbb14591db3e47caf8c" ON "stock_movement"  ("customerId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "stock_movement" ADD CONSTRAINT "FK_33abb1cdbb14591db3e47caf8c9" FOREIGN KEY ("customerId") REFERENCES "customer"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "stock_movement" DROP CONSTRAINT "FK_33abb1cdbb14591db3e47caf8c9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_33abb1cdbb14591db3e47caf8c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "stock_movement" DROP COLUMN "customerId"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_customer_document_number_active"`,
    );
    await queryRunner.query(`DROP TABLE "customer"`);
  }
}
