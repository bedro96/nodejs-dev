import { Controller, Get, Render, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from './common/guards/optional-jwt-auth.guard';

@Controller()
export class AppController {
  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @Render('home')
  home(@Req() req) {
    return {
      title: 'Home',
      user: req.user,
    };
  }

  @Get('login')
  @Render('login')
  loginPage() {
    return {
      title: 'Login',
    };
  }

  @Get('register')
  @Render('register')
  registerPage() {
    return {
      title: 'Register',
    };
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  @Render('dashboard')
  dashboard(@Req() req) {
    return {
      title: 'Dashboard',
      user: req.user,
    };
  }
}
