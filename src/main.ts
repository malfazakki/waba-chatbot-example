import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS if you plan to test from a frontend or external tool easily
  app.enableCors();

  await app.listen(3000);
}

bootstrap().catch((err) => {
  console.error('Error starting application:', err);
  process.exit(1);
});
