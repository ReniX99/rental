import { extname, resolve } from 'node:path';
import type { ConfigService } from '@nestjs/config';
import type { DataSourceOptions } from 'typeorm';

export function getDatabaseOptions(config: ConfigService): DataSourceOptions {
  const extension =
    process.env.NODE_ENV === 'production'
      ? '.js'
      : extname(__filename);

  return {
    type: 'postgres',
    host: config.get<string>('POSTGRES_HOST'),
    port: Number(config.get<string>('POSTGRES_PORT')),
    database: config.get<string>('POSTGRES_DB'),
    username: config.get<string>('POSTGRES_USER'),
    password: config.get<string>('POSTGRES_PASSWORD'),
    uuidExtension: 'pgcrypto',
    entities: [
      resolve(__dirname, `../modules/**/*.entity${extension}`),
    ],
    migrations: [resolve(__dirname, `migrations/*${extension}`)],
    synchronize: false,
    migrationsRun: false,
    installExtensions: false,
  };
}
