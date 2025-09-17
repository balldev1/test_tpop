import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import './queues/ticket.processor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:3001',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // ลบ field ที่ไม่อยู่ใน DTO
      transform: true, // แปลง type ของ query/body ให้ตรง DTO
      forbidNonWhitelisted: true, // โยน error ถ้ามี field ไม่รู้จัก
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
