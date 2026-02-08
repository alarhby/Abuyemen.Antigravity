import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExpressAdapter, NestExpressApplication } from '@nestjs/platform-express';
import { INestApplication } from '@nestjs/common';
import express, { Express } from 'express';
import { join } from 'path';

const allowedOrigins = [
  'https://abuyemen.vercel.app',
  'https://abuyemen-admin.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:8081',
  'http://10.151.119.75:3000',
  'http://10.151.119.75:8081',
];

let cachedServer: Express | null = null;

async function createNestApp() {
  if (cachedServer) {
    return cachedServer;
  }

  try {
    const expressApp = express();

    expressApp.use((req, res, next) => {
      const origin = req.headers.origin as string | undefined;
      if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader(
          'Access-Control-Allow-Methods',
          'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS'
        );
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type,Accept,Authorization,X-User-Id'
        );
      }

      if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
      }

      return next();
    });

    // Basic health check to avoid 500 on root path
    expressApp.get('/', (_req, res) => {
      res.status(200).send('OK');
    });

    const app = await NestFactory.create<NestExpressApplication>(
      AppModule,
      new ExpressAdapter(expressApp),
      { logger: ['error', 'warn'] }
    );

    app.enableCors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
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

    await app.init();
    cachedServer = expressApp;
    return expressApp;
  } catch (error) {
    console.error('Failed to initialize Nest app:', error);
    throw error;
  }
}

export default async (req, res) => {
  try {
    const server = await createNestApp();
    return server(req, res);
  } catch (error) {
    console.error('Request failed:', error);
    // Return the actual error to the client for debugging
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: error.message,
      stack: error.stack
    });
  }
};
