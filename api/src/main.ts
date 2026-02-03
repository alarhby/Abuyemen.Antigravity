import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

  import { NestExpressApplication } from '@nestjs/platform-express';
  import { join } from 'path';

  async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    
    const allowedOrigins = [
      'https://abuyemen.vercel.app',
      'http://localhost:3000',
      'http://localhost:8081',
      'http://10.151.119.75:3000',
      'http://10.151.119.75:8081',
    ];

    app.enableCors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          console.log(`CORS blocked origin: ${origin}`);
          callback(new Error('Not allowed by CORS'));
        }
      },
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-User-Id'],
      credentials: true,
      preflightContinue: false,
      optionsSuccessStatus: 204,
    });

    app.useStaticAssets(join(process.cwd(), 'public'), {
      prefix: '/public/',
    });
    
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

void bootstrap();