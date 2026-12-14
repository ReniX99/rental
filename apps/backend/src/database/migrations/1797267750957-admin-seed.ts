import { argon2id, hash } from 'argon2';
import { isEmail } from 'class-validator';
import type { MigrationInterface, QueryRunner } from 'typeorm';

const ADMIN_ID = '2442a4d1-80c2-4656-8f99-757ce650d9c1';
const ADMIN_PHONE = 'admin';

export class AdminSeed1797267750957 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const email = process.env.ADMIN_EMAIL?.trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || email.length > 255 || !isEmail(email)) {
      throw new Error('ADMIN_EMAIL должен содержать корректный email.');
    }

    if (!password?.trim() || !/^.{6,}$/su.test(password)) {
      throw new Error('ADMIN_PASSWORD должен содержать не менее 6 символов.');
    }

    const passwordHash = await hash(password, { type: argon2id });

    await queryRunner.query(
      `INSERT INTO "users"
        ("id", "first_name", "last_name", "email", "phone", "password_hash", "role")
       VALUES ($1, $2, $3, $4, $5, $6, 'ADMIN')`,
      [ADMIN_ID, 'Администратор', 'Системы', email, ADMIN_PHONE, passwordHash],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DELETE FROM "users" WHERE "id" = $1', [ADMIN_ID]);
  }
}
