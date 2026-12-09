import type { MigrationInterface, QueryRunner } from 'typeorm';

const categories = [
  {
    id: '8ec306db-8cba-4959-aaf6-7a21b7b93b34',
    name: 'Велосипеды',
    description: 'Городские, горные и детские велосипеды.',
  },
  {
    id: 'fc7a5f17-bfc8-42aa-abba-0afc70b7fdd6',
    name: 'Самокаты',
    description: 'Городские и трюковые самокаты.',
  },
  {
    id: 'e377f9a4-a271-4e54-a037-3e6541aa1c8c',
    name: 'Роликовые коньки',
    description: 'Роликовые коньки для прогулок и тренировок.',
  },
  {
    id: 'aa1f5330-de43-47b1-a1f3-3d84aa0626c8',
    name: 'Скейтборды и лонгборды',
    description: 'Доски для катания по городу и в скейт-парках.',
  },
  {
    id: 'd3afb669-3913-43ac-aee1-4a2a604264eb',
    name: 'Горные лыжи',
    description: 'Лыжи, ботинки и палки для катания на горных склонах.',
  },
  {
    id: '3dd06b22-577c-4d66-9d38-fc3f28f1efe0',
    name: 'Беговые лыжи',
    description: 'Лыжи, ботинки и палки для классического и конькового хода.',
  },
  {
    id: '137f9b04-c306-4300-bb1d-1df2a90e9ed1',
    name: 'Сноуборды',
    description: 'Сноуборды, крепления и ботинки для катания на склонах.',
  },
  {
    id: '3ad28532-e5bf-4e2e-8321-32911e32bba4',
    name: 'Ледовые коньки',
    description: 'Фигурные, хоккейные и прогулочные коньки.',
  },
  {
    id: '5ca7ffb9-2846-4b32-9eb7-d2507beecfa9',
    name: 'Санки и тюбинги',
    description: 'Инвентарь для катания с оборудованных снежных горок.',
  },
  {
    id: '54b728e1-087f-4e27-a942-67f8fe2e6d62',
    name: 'SUP-доски',
    description: 'Доски и вёсла для прогулок по воде.',
  },
  {
    id: 'e932462d-ffe8-45c2-a27d-e4cd0de28eb5',
    name: 'Каяки и байдарки',
    description: 'Гребные лодки и вёсла для водных прогулок и походов.',
  },
  {
    id: '35b37fff-79fc-47af-8466-d87f79a34c3b',
    name: 'Туристическое снаряжение',
    description: 'Палатки, спальники, рюкзаки и треккинговые палки.',
  },
  {
    id: '22e9feb4-65ba-4b70-b447-2ab77e44f203',
    name: 'Теннис и бадминтон',
    description: 'Ракетки, мячи, воланы и сетки для игр с ракетками.',
  },
  {
    id: '65997d96-80d8-4b48-b4ea-09182d67bfc4',
    name: 'Командные игры',
    description: 'Мячи и другой инвентарь для футбола, баскетбола и волейбола.',
  },
  {
    id: '5146d278-a8ca-4f4f-8210-b4716f099d3f',
    name: 'Защитное снаряжение',
    description: 'Шлемы, наколенники, налокотники и защитные жилеты.',
  },
];

export class CategoriesSeed1796828034819 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO "categories" ("id", "name", "description")
       SELECT "id", "name", "description"
       FROM jsonb_to_recordset($1::jsonb) AS category (
         "id" uuid, "name" varchar, "description" text
       )
       ON CONFLICT ("name") DO NOTHING`,
      [JSON.stringify(categories)],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'DELETE FROM "categories" WHERE "id" = ANY($1::uuid[])',
      [categories.map(({ id }) => id)],
    );
  }
}
