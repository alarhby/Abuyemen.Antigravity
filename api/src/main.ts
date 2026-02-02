import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

  import { NestExpressApplication } from '@nestjs/platform-express';
  import { join } from 'path';

  async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableCors({
      origin: '*',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
      allowedHeaders: 'Content-Type,Accept,Authorization,X-User-Id',
    });

    app.useStaticAssets(join(process.cwd(), 'public'), {
      prefix: '/public/',
    });
    
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

void bootstrap();