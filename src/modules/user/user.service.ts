import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(userId);
    
    if (updateProfileDto.fullName) {
      user.fullName = updateProfileDto.fullName;
    }
    
    if (updateProfileDto.phoneNumber) {
      user.phoneNumber = updateProfileDto.phoneNumber;
    }

    return await this.userRepository.save(user);
  }

  async getProfile(userId: string): Promise<Partial<User>> {
    const user = await this.findById(userId);
    const { password, ...profile } = user;
    return profile;
  }
}
