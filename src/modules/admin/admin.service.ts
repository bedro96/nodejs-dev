import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { Blog } from '../../database/entities/blog.entity';
import { News } from '../../database/entities/news.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Blog)
    private blogRepository: Repository<Blog>,
    @InjectRepository(News)
    private newsRepository: Repository<News>,
  ) {}

  async getAllUsers(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ users: User[]; total: number }> {
    const [users, total] = await this.userRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { users, total };
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['blogs'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async toggleUserStatus(id: string): Promise<User> {
    const user = await this.getUserById(id);
    user.isActive = !user.isActive;
    return await this.userRepository.save(user);
  }

  async updateUserRole(id: string, role: UserRole): Promise<User> {
    const user = await this.getUserById(id);
    user.role = role;
    return await this.userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.getUserById(id);
    await this.userRepository.remove(user);
  }

  async getAllBlogs(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ blogs: Blog[]; total: number }> {
    const [blogs, total] = await this.blogRepository.findAndCount({
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { blogs, total };
  }

  async deleteBlog(id: string): Promise<void> {
    const blog = await this.blogRepository.findOne({ where: { id } });
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }
    await this.blogRepository.remove(blog);
  }

  async getAllNews(
    page: number = 1,
    limit: number = 20,
  ): Promise<{ news: News[]; total: number }> {
    const [news, total] = await this.newsRepository.findAndCount({
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { news, total };
  }

  async deleteNews(id: string): Promise<void> {
    const news = await this.newsRepository.findOne({ where: { id } });
    if (!news) {
      throw new NotFoundException('News not found');
    }
    await this.newsRepository.remove(news);
  }

  async getStatistics() {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({ where: { isActive: true } });
    const totalBlogs = await this.blogRepository.count();
    const publishedBlogs = await this.blogRepository.count({ where: { isPublished: true } });
    const totalNews = await this.newsRepository.count();

    return {
      totalUsers,
      activeUsers,
      totalBlogs,
      publishedBlogs,
      totalNews,
    };
  }
}
