import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { News } from '../../database/entities/news.entity';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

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
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { news, total };
  }

  async findOne(id: string): Promise<News> {
    const news = await this.newsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!news) {
      throw new NotFoundException('News item not found');
    }

    return news;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async update(id: string, userId: string, updateNewsDto: UpdateNewsDto): Promise<News> {
    const news = await this.findOne(id);

    // Admin can update any news item (controller already enforces admin role)
    Object.assign(news, updateNewsDto);
    return await this.newsRepository.save(news);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async delete(id: string, userId: string): Promise<void> {
    const news = await this.findOne(id);

    // Admin can delete any news item (controller already enforces admin role)
    await this.newsRepository.remove(news);
  }

  async getRecentNews(limit: number = 4): Promise<News[]> {
    try {
      return await this.newsRepository.find({
        relations: ['author'],
        order: { createdAt: 'DESC' },
        take: limit,
      });
    } catch (error) {
      // Return empty array if news table doesn't exist yet (migration not run)
      // This prevents dashboard from crashing when news table is not created
      return [];
    }
  }
}
