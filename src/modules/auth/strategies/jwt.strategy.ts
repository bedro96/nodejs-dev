import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { RedisService } from '../../../config/redis.config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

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
        throw new UnauthorizedException('Token not found in cache');
      }
    } catch (error) {
      // If Redis is down or unavailable, log the error but still validate the JWT signature
      this.logger.warn(`Redis validation error: ${error.message}`);
      // SECURITY NOTE: This fallback behavior allows the app to function when Redis is unavailable
      // However, it means revoked tokens (from logout) will still be accepted as valid
      // For production, consider: implementing alternative token blacklist, circuit breaker pattern,
      // or requiring Redis to be available for authentication
      // In this case, we rely on JWT signature validation which already passed
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
