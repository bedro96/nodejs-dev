import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import fastifyCookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  // Register cookie support
  await app.register(fastifyCookie, {
    secret: process.env.JWT_SECRET || 'my-secret',
  });

  // Register static assets
  await app.register(fastifyStatic, {
    root: join(__dirname, '..', 'public'),
    prefix: '/public/',
  });

  // Register view engine with Handlebars
  const handlebars = require('handlebars');
  
  // Register Handlebars helpers
  handlebars.registerHelper('eq', (a, b) => a === b);
  handlebars.registerHelper('gt', (a, b) => a > b);
  handlebars.registerHelper('add', (a, b) => a + b);
  handlebars.registerHelper('subtract', (a, b) => a - b);
  handlebars.registerHelper('times', function(n, block) {
    let accum = '';
    for(let i = 1; i <= n; ++i)
      accum += block.fn(i);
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
        footer: 'partials/footer',
        navbar: 'partials/navbar',
      },
    },
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS if needed
  app.enableCors({
    origin: process.env.APP_URL || 'http://localhost:3000',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
