import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog } from '../../database/entities/blog.entity';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private blogRepository: Repository<Blog>,
  ) {}

  async create(userId: string, createBlogDto: CreateBlogDto): Promise<Blog> {
    const blog = this.blogRepository.create({
      ...createBlogDto,
      authorId: userId,
    });
    return await this.blogRepository.save(blog);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ blogs: Blog[]; total: number }> {
    const [blogs, total] = await this.blogRepository.findAndCount({
      where: { isPublished: true },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { blogs, total };
  }

  async findByUser(userId: string): Promise<Blog[]> {
    return await this.blogRepository.find({
      where: { authorId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Blog> {
    const blog = await this.blogRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    return blog;
  }

  async update(id: string, userId: string, updateBlogDto: UpdateBlogDto): Promise<Blog> {
    const blog = await this.findOne(id);

    if (blog.authorId !== userId) {
      throw new ForbiddenException('You can only update your own blog posts');
    }

    Object.assign(blog, updateBlogDto);
    return await this.blogRepository.save(blog);
  }

  async delete(id: string, userId: string): Promise<void> {
    const blog = await this.findOne(id);

    if (blog.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own blog posts');
    }

    await this.blogRepository.remove(blog);
  }

  async getRecentBlogs(limit: number = 5): Promise<Blog[]> {
    return await this.blogRepository.find({
      where: { isPublished: true },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
