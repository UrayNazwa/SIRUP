import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

BigInt.prototype['toJSON'] = function () {
    return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Tambahkan baris ini sebelum app.listen
  app.enableCors({
    origin: '*', // Untuk tahap dev, ini mengizinkan semua akses. 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000); // Pastikan port ini sesuai
}
bootstrap();
