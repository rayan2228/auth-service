import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTenantFK1796992157142 implements MigrationInterface {
    name = 'AddTenantFK1796992157142';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "users" DROP CONSTRAINT "FK_57b255665d480813a9baa1db9d7"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" RENAME COLUMN "createdAtId" TO "tenantId"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" ADD CONSTRAINT "FK_c58f7e88c286e5e3478960a998b" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "users" DROP CONSTRAINT "FK_c58f7e88c286e5e3478960a998b"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" RENAME COLUMN "tenantId" TO "createdAtId"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" ADD CONSTRAINT "FK_57b255665d480813a9baa1db9d7" FOREIGN KEY ("createdAtId") REFERENCES "tenants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }
}
