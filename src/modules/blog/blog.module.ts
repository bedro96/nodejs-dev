import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { Blog } from '../../database/entities/blog.entity';
import { Tag } from '../../database/entities/tag.entity';
import { Comment } from '../../database/entities/comment.entity';
import { RedisService } from '../../config/redis.config';

@Module({
  imports: [TypeOrmModule.forFeature([Blog, Tag, Comment])],
  controllers: [BlogController],
  providers: [BlogService, RedisService],
  exports: [BlogService],
})
export class BlogModule {}
