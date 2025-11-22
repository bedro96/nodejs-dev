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
import { BlogService } from './blog.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Controller('blog')
export class BlogController {
  constructor(private blogService: BlogService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Req() req,
    @Body() createBlogDto: CreateBlogDto,
  ) {
    // Note: File uploads should be handled using @fastify/multipart plugin
    // For this implementation, files field accepts array of file URLs
    // In production, implement proper multipart handling with file storage
    return this.blogService.create(req.user.sub, createBlogDto);
  }

  @Get()
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10') {
    return this.blogService.findAll(+page, +limit);
  }

  @Get('my-blogs')
  @UseGuards(JwtAuthGuard)
  async myBlogs(@Req() req) {
    return this.blogService.findByUser(req.user.sub);
  }

  @Get('list')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-list')
  async blogListPage(@Req() req, @Query('page') page: string = '1') {
    const { blogs, total } = await this.blogService.findAll(+page, 10);
    return {
      title: 'Blog Posts',
      user: req.user,
      blogs,
      currentPage: +page,
      totalPages: Math.ceil(total / 10),
    };
  }

  @Get('create-page')
  @UseGuards(JwtAuthGuard)
  @Render('blog-create')
  createPage(@Req() req) {
    return {
      title: 'Create Blog Post',
      user: req.user,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Get(':id/view')
  @UseGuards(OptionalJwtAuthGuard)
  @Render('blog-detail')
  async viewBlog(@Param('id') id: string, @Req() req) {
    const blog = await this.blogService.findOne(id);
    return {
      title: blog.title,
      user: req.user,
      blog,
    };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Req() req,
    @Body() updateBlogDto: UpdateBlogDto,
  ) {
    return this.blogService.update(id, req.user.sub, updateBlogDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @Req() req) {
    await this.blogService.delete(id, req.user.sub);
    return { message: 'Blog post deleted successfully' };
  }
}
