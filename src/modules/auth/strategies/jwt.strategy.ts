import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { RedisService } from '../../../config/redis.config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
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
      console.error('Redis validation error:', error.message);
      // In this case, we rely on JWT signature validation which already passed
      // This allows the app to function even if Redis is temporarily unavailable
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
