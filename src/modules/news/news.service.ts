import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { News } from '../../database/entities/news.entity';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { UserRole } from '../../database/entities/user.entity';

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private newsRepository: Repository<News>,
  ) {}

  async create(userId: string, createNewsDto: CreateNewsDto): Promise<News> {
    const news = this.newsRepository.create({
      ...createNewsDto,
      authorId: userId,
    });
    return await this.newsRepository.save(news);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ news: News[]; total: number }> {
    const [news, total] = await this.newsRepository.findAndCount({
      where: { isPublished: true },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { news, total };
  }

  async findTop(limit: number = 4): Promise<News[]> {
    return await this.newsRepository.find({
      where: { isPublished: true },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findOne(id: string): Promise<News> {
    const news = await this.newsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!news) {
      throw new NotFoundException('News not found');
    }

    return news;
  }

  async update(
    id: string,
    userId: string,
    userRole: UserRole,
    updateNewsDto: UpdateNewsDto,
  ): Promise<News> {
    const news = await this.findOne(id);

    // Only admins can update news
    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can update news');
    }

    Object.assign(news, updateNewsDto);
    return await this.newsRepository.save(news);
  }

  async delete(id: string, userId: string, userRole: UserRole): Promise<void> {
    const news = await this.findOne(id);

    // Only admins can delete news
    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can delete news');
    }

    await this.newsRepository.remove(news);
  }
}
