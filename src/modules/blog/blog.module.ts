import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { Blog } from '../../database/entities/blog.entity';
import { RedisService } from '../../config/redis.config';

@Module({
  imports: [TypeOrmModule.forFeature([Blog])],
  controllers: [BlogController],
  providers: [BlogService, RedisService],
  exports: [BlogService],
})
export class BlogModule {}
