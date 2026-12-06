import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const clientUrl = config.get<string>('CLIENT_URL');

  if (clientUrl) {
    const {origin} = new URL(clientUrl);

    app.enableCors({ origin: [origin] });
  }

  await app.listen(config.get<string>('PORT') ?? 3000);
}
await bootstrap();
