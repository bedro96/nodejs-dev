import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Render,
} from '@nestjs/common';
import { NewsService } from './news.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Controller('news')
export class NewsController {
  constructor(private newsService: NewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Req() req, @Body() createNewsDto: CreateNewsDto) {
    return this.newsService.create(req.user.sub, createNewsDto);
  }

  @Get()
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10') {
    return this.newsService.findAll(+page, +limit);
  }

  @Get('list')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('news-list')
  async newsListPage(@Req() req, @Query('page') page: string = '1') {
    const { news, total } = await this.newsService.findAll(+page, 10);
    return {
      title: 'News',
      user: req.user,
      news,
      currentPage: +page,
      totalPages: Math.ceil(total / 10),
    };
  }

  @Get('create-page')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Render('news-create')
  createPage(@Req() req) {
    return {
      title: 'Create News',
      user: req.user,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.newsService.findOne(id);
  }

  @Get(':id/view')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('news-detail')
  async viewNews(@Param('id') id: string, @Req() req) {
    const news = await this.newsService.findOne(id);
    return {
      title: news.title,
      user: req.user,
      news,
    };
  }

  @Get(':id/edit-page')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Render('news-edit')
  async editPage(@Param('id') id: string, @Req() req) {
    const news = await this.newsService.findOne(id);
    return {
      title: 'Edit News',
      user: req.user,
      news,
    };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(@Param('id') id: string, @Req() req, @Body() updateNewsDto: UpdateNewsDto) {
    return this.newsService.update(id, req.user.sub, updateNewsDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async delete(@Param('id') id: string, @Req() req) {
    await this.newsService.delete(id, req.user.sub);
    return { message: 'News item deleted successfully' };
  }
}
