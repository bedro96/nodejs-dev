import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { join } from 'path';
import fastifyCookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  // Register cookie support
  await app.register(fastifyCookie, {
    secret: process.env.JWT_SECRET || 'my-secret',
  });

  // Register static assets
  await app.register(fastifyStatic, {
    root: join(__dirname, '..', 'public'),
    prefix: '/public/',
  });

  // Serve uploaded files from UPLOAD_DIR at /uploads/
  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  await app.register(fastifyStatic, {
    root: join(process.cwd(), uploadDir),
    prefix: '/uploads/',
    // Avoid re-decorating reply (sendFile) when registering static twice
    decorateReply: false,
  });

  // Register view engine with Handlebars
  const handlebars = require('handlebars');

  // Register Handlebars helpers
  handlebars.registerHelper('eq', (a, b) => a === b);
  handlebars.registerHelper('gt', (a, b) => a > b);
  handlebars.registerHelper('add', (a, b) => a + b);
  handlebars.registerHelper('subtract', (a, b) => a - b);
  handlebars.registerHelper('times', function (n, block) {
    let accum = '';
    for (let i = 1; i <= n; ++i) accum += block.fn(i);
    return accum;
  });
  handlebars.registerHelper('substring', (str, start, end) => {
    if (!str) return '';
    return str.substring(start, end);
  });
  handlebars.registerHelper('formatDate', (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  });
  handlebars.registerHelper('getFilename', (path) => {
    if (!path) return '';
    return path.split('/').pop();
  });

  // Register @fastify/view plugin
  await app.register(require('@fastify/view'), {
    engine: {
      handlebars: handlebars,
    },
    root: join(__dirname, '..', 'views'),
    layout: 'layouts/main',
    options: {
      partials: {
        footer: 'partials/footer.hbs',
        navbar: 'partials/navbar.hbs',
      },
    },
  });

  // Register multipart support for file uploads (handles multipart/form-data)
  // Limit per-file size to 10MB to match frontend guidance
  await app.register(require('@fastify/multipart'), {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10 MB
      files: 5, // max 5 files per upload
    },
  });

  // Global validation pipe - map class-validator errors to a field->message object
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      validationError: { target: false, value: false },
      exceptionFactory: (errors) => {
        const formatted = errors.reduce(
          (acc, err) => {
            const constraints = err.constraints ? Object.values(err.constraints) : [];
            acc[err.property] = constraints.join(', ');
            return acc;
          },
          {} as Record<string, string>,
        );
        // Use the first field error as the top-level, human-friendly message
        const firstMessage = Object.values(formatted)[0] || 'Validation failed';
        return new BadRequestException({ message: firstMessage, errors: formatted });
      },
    }),
  );

  // Enable CORS if needed
  app.enableCors({
    origin: process.env.APP_URL || 'http://localhost:8000',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
