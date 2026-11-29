import { MigrationInterface, QueryRunner } from 'typeorm';

export class ProductVideos1795953600000 implements MigrationInterface {
    async up(runner: QueryRunner) {
        await runner.query('ALTER TABLE product ADD customFieldsYoutubevideoids text NULL');
    }

    async down(runner: QueryRunner) {
        await runner.query('ALTER TABLE product DROP COLUMN customFieldsYoutubevideoids');
    }
}
