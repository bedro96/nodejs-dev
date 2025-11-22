import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../../database/entities/user.entity';
import { Blog } from '../../database/entities/blog.entity';
import { RedisService } from '../../config/redis.config';

@Module({
  imports: [TypeOrmModule.forFeature([User, Blog])],
  controllers: [AdminController],
  providers: [AdminService, RedisService],
})
export class AdminModule {}
