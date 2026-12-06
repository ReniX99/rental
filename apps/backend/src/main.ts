import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const clientUrl = config.get<string>('CLIENT_URL');

  if (clientUrl) {
    const { origin } = new URL(clientUrl);

    app.enableCors({ origin: [origin] });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      transform: false,
      transformOptions: { enableImplicitConversion: false },
      whitelist: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
    }),
  );

  await app.listen(config.get<string>('PORT') ?? 3000);
}
void bootstrap();
