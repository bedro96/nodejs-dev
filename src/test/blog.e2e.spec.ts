import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

describe('BlogController (e2e) validation', () => {
  let app: INestApplication & NestFastifyApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    // Use the same global pipe as main.ts to match behavior
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/blog (POST) returns structured validation error for missing fields', async () => {
    const res = await request(app.getHttpServer())
      .post('/blog')
      .set('Accept', 'application/json')
      .send({})
      .expect(400);

    expect(res.body).toHaveProperty('message');
    expect(typeof res.body.message).toBe('string');
    expect(res.body).toHaveProperty('errors');
    expect(res.body.errors).toHaveProperty('title');
    expect(res.body.errors).toHaveProperty('content');
  });
});
