import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private client: Redis;

  constructor(private configService: ConfigService) {
    const useTls =
      this.configService.get('REDIS_SSL') === 'true' ||
      (this.configService.get('REDIS_HOST') || '').includes('.redis.azure.net');
    this.client = new Redis({
      host: this.configService.get('REDIS_HOST') || 'localhost',
      port: +this.configService.get('REDIS_PORT') || 6379,
      password: this.configService.get('REDIS_PASSWORD') || undefined,
      db: +this.configService.get('REDIS_DB') || 0,
      tls: useTls ? { rejectUnauthorized: false } : undefined,
      // Prevent unhandled MaxRetriesPerRequestError by increasing or disabling retries
      maxRetriesPerRequest: this.configService.get('REDIS_MAX_RETRIES')
        ? parseInt(this.configService.get('REDIS_MAX_RETRIES'))
        : 20,
      // Optional: backoff strategy
      retryStrategy: (times: number) => Math.min(times * 50, 2000),
    });
  }

  getClient(): Redis {
    return this.client;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setex(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }
}
