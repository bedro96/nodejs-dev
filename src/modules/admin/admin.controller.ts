import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  Render,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @Render('admin/dashboard')
  async dashboard(@Req() req) {
    const stats = await this.adminService.getStatistics();
    return {
      title: 'Admin Dashboard',
      user: req.user,
      stats,
    };
  }

  @Get('users')
  async getUsers(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.adminService.getAllUsers(+page, +limit);
  }

  @Get('users-page')
  @Render('admin/users')
  async usersPage(@Req() req, @Query('page') page: string = '1') {
    const { users, total } = await this.adminService.getAllUsers(+page, 20);
    return {
      title: 'User Management',
      user: req.user,
      users,
      currentPage: +page,
      totalPages: Math.ceil(total / 20),
    };
  }

  @Get('users/:id')
  async getUserById(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Put('users/:id/toggle-status')
  async toggleUserStatus(@Param('id') id: string) {
    return this.adminService.toggleUserStatus(id);
  }

  @Put('users/:id/role')
  async updateUserRole(@Param('id') id: string, @Body() updateUserRoleDto: UpdateUserRoleDto) {
    return this.adminService.updateUserRole(id, updateUserRoleDto.role);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    await this.adminService.deleteUser(id);
    return { message: 'User deleted successfully' };
  }

  @Get('blogs')
  async getBlogs(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.adminService.getAllBlogs(+page, +limit);
  }

  @Get('blogs-page')
  @Render('admin/blogs')
  async blogsPage(@Req() req, @Query('page') page: string = '1') {
    const { blogs, total } = await this.adminService.getAllBlogs(+page, 20);
    return {
      title: 'Blog Management',
      user: req.user,
      blogs,
      currentPage: +page,
      totalPages: Math.ceil(total / 20),
    };
  }

  @Delete('blogs/:id')
  async deleteBlog(@Param('id') id: string) {
    await this.adminService.deleteBlog(id);
    return { message: 'Blog deleted successfully' };
  }

  @Get('news')
  async getNews(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.adminService.getAllNews(+page, +limit);
  }

  @Get('news-page')
  @Render('admin/news')
  async newsPage(@Req() req, @Query('page') page: string = '1') {
    const { news, total } = await this.adminService.getAllNews(+page, 20);
    return {
      title: 'News Management',
      user: req.user,
      news,
      currentPage: +page,
      totalPages: Math.ceil(total / 20),
    };
  }

  @Delete('news/:id')
  async deleteNews(@Param('id') id: string) {
    await this.adminService.deleteNews(id);
    return { message: 'News deleted successfully' };
  }
}
