import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { RedisService } from '../../../config/redis.config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);
  private redisHealthy = true;
  private lastRedisCheck = 0;
  private readonly REDIS_CHECK_INTERVAL = 30000; // 30 seconds

  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const cookieName = configService.get('JWT_COOKIE_NAME') || 'auth_token';
          return request?.cookies?.[cookieName];
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
      passReqToCallback: true,
    });
  }

  private async checkRedisHealth(): Promise<boolean> {
    const now = Date.now();
    // Use cached health status if checked recently
    if (now - this.lastRedisCheck < this.REDIS_CHECK_INTERVAL) {
      return this.redisHealthy;
    }

    try {
      await this.redisService.getClient().ping();
      this.redisHealthy = true;
      this.lastRedisCheck = now;
      return true;
    } catch (error) {
      this.redisHealthy = false;
      this.lastRedisCheck = now;
      this.logger.warn(`Redis health check failed: ${error.message}`);
      return false;
    }
  }

  async validate(request: Request, payload: any) {
    const cookieName = this.configService.get('JWT_COOKIE_NAME') || 'auth_token';
    const token = request?.cookies?.[cookieName];

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      // Validate token against Redis
      const isValid = await this.redisService.exists(`auth:${payload.sub}`);
      if (!isValid) {
        // Token not found in Redis - check if Redis is actually working
        const redisHealthy = await this.checkRedisHealth();
        if (redisHealthy) {
          // Redis is working but token not found - legitimate auth failure
          throw new UnauthorizedException('Token not found in cache');
        }
        // Redis is down, allow fallback to JWT signature validation
        this.logger.warn('Redis unavailable, falling back to JWT signature validation');
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        // Re-throw auth failures
        throw error;
      }
      // Redis operation error - fallback to JWT signature validation
      this.logger.warn(`Redis validation error: ${error.message}`);
      // SECURITY NOTE: This fallback behavior allows the app to function when Redis is unavailable
      // However, it means revoked tokens (from logout) will still be accepted as valid
      // For production, consider: implementing alternative token blacklist, circuit breaker pattern,
      // or requiring Redis to be available for authentication
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
