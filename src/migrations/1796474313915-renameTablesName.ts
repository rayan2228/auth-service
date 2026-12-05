import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameTablesName1796474313915 implements MigrationInterface {
    name = 'RenameTablesName1796474313915';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.renameTable('user', 'users');
        await queryRunner.renameTable('refresh_token', 'refreshTokens');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.renameTable('refreshTokens', 'refresh_token');
        await queryRunner.renameTable('users', 'user');
    }
}
