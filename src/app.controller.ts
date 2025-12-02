import { Controller, Get, Render, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from './common/guards/optional-jwt-auth.guard';
import { BlogService } from './modules/blog/blog.service';
import { NewsService } from './modules/news/news.service';

@Controller()
export class AppController {
  constructor(
    private blogService: BlogService,
    private newsService: NewsService,
  ) {}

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
  async dashboard(@Req() req) {
    const trendingTags = await this.blogService.getTrendingTags(10);
    const recentNews = await this.newsService.getRecentNews(4);
    return {
      title: 'Dashboard',
      user: req.user,
      trendingTags,
      recentNews,
    };
  }

  @Get('iot-dashboard')
  @UseGuards(JwtAuthGuard)
  @Render('iot-dashboard')
  async iotDashboard(@Req() req) {
    return {
      title: 'IoT Monitor',
      user: req.user,
    };
  }

  @Get('iot-settings')
  @UseGuards(JwtAuthGuard)
  @Render('iot-settings')
  async iotSettings(@Req() req) {
    return {
      title: 'IoT Settings',
      user: req.user,
    };
  }
}
