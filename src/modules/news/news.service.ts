import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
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

  async update(id: string, userId: string, updateNewsDto: UpdateNewsDto): Promise<News> {
    const news = await this.findOne(id);

    if (news.authorId !== userId) {
      throw new ForbiddenException('You can only update your own news items');
    }

    Object.assign(news, updateNewsDto);
    return await this.newsRepository.save(news);
  }

  async delete(id: string, userId: string): Promise<void> {
    const news = await this.findOne(id);

    if (news.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own news items');
    }

    await this.newsRepository.remove(news);
  }

  async getRecentNews(limit: number = 4): Promise<News[]> {
    return await this.newsRepository.find({
      relations: ['author'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
