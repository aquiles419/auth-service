import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { apiReference } from '@scalar/nestjs-api-reference';
import * as path from 'path';
import * as fs from 'fs';

import { scalarConfig } from './config/scalar.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Trust proxy headers on Railway to get correct client IPs
  app.set('trust proxy', 1);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const isProduction = process.env.NODE_ENV === 'production';
  const allowAll = ['true', '1', 'yes', 'y'].includes(
    (process.env.ALLOW_ALL ?? '').trim().toLowerCase(),
  );
  const rawAllowedOrigins = process.env.ALLOWED_ORIGINS;
  const isEnvDefined = typeof rawAllowedOrigins !== 'undefined';

  const allowedOrigins = (
    isProduction
      ? (rawAllowedOrigins ?? '')
      : isEnvDefined
        ? rawAllowedOrigins
        : 'http://localhost:3000'
  )
    .split(',')
    .map((origin: string) => origin.trim())
    .filter((origin: string) => origin.length > 0);

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (allowAll) {
      next();
      return;
    }
    const origin = req.headers.origin;

    const blockAll = allowedOrigins.length === 0;
    const originMissingInProd = isProduction && !origin;
    const originNotAllowed = !!origin && !allowedOrigins.includes(origin);

    if (blockAll || originMissingInProd || originNotAllowed) {
      res.status(403).json({
        success: false,
        statusCode: 403,
        message: 'CORS: origin not allowed',
        error: 'Forbidden',
        timestamp: new Date().toISOString(),
        path: req.url,
      });
      return;
    }

    next();
  });

  const openApiPath = path.join(__dirname, '..', 'docs', 'openapi.yaml');
  const openApiSpec = fs.readFileSync(openApiPath, 'utf8');

  app.use('/docs', apiReference(scalarConfig(openApiSpec)));

  app.enableCors(
    allowAll
      ? {
          origin: true,
          credentials: true,
        }
      : {
          origin: (
            origin: string | undefined,
            callback: (err: Error | null, allow?: boolean) => void,
          ) => {
            if (!origin) {
              callback(null, true);
              return;
            }
            if (allowedOrigins.includes(origin)) {
              callback(null, true);
              return;
            }
            callback(null, false);
          },
          credentials: true,
        },
  );

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
