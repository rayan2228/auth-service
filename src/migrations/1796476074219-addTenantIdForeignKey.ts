import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTenantIdForeignKey1796476074219 implements MigrationInterface {
    name = 'AddTenantIdForeignKey1796476074219';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "users" ADD "createdAtId" integer`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" ADD CONSTRAINT "FK_57b255665d480813a9baa1db9d7" FOREIGN KEY ("createdAtId") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "users" DROP CONSTRAINT "FK_57b255665d480813a9baa1db9d7"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" DROP COLUMN "createdAtId"`,
        );
    }
}
