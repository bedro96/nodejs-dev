import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Res,
  UseGuards,
  Req,
  Redirect,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    const result = await this.authService.login(loginDto);

    // Set JWT in cookie
    reply.setCookie(
      this.configService.get('JWT_COOKIE_NAME') || 'auth_token',
      result.access_token,
      {
        httpOnly: true,
        secure: this.configService.get('NODE_ENV') === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      },
    );

    return {
      message: 'Login successful',
      user: result.user,
    };
  }

  @Get('verify-email')
  @Redirect('/', 302)
  async verifyEmail(@Query('token') token: string) {
    await this.authService.verifyEmail(token);
    return { url: '/login?verified=true' };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    const user = req['user'];
    await this.authService.logout(user.sub);

    // Clear cookie
    reply.clearCookie(this.configService.get('JWT_COOKIE_NAME') || 'auth_token');

    return { message: 'Logged out successfully' };
  }
}
