import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        process.env.NODE_ENV === 'production' ? '.env.prod' : '.env.dev',
        '.env',
        resolve(__dirname, '../../../../.env'),
      ],
    }),
  ],
  exports: [ConfigModule],
})
export class AppConfigModule {}
