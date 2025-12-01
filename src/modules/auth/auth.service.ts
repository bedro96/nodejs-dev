import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../database/entities/user.entity';
import { EmailVerification } from '../../database/entities/email-verification.entity';
import { RedisService } from '../../config/redis.config';
import { EmailService } from '../email/email.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(EmailVerification)
    private emailVerificationRepository: Repository<EmailVerification>,
    private jwtService: JwtService,
    private redisService: RedisService,
    private emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ message: string }> {
    const { email, password, fullName, phoneNumber } = registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      fullName,
      phoneNumber,
      emailVerified: false,
    });

    await this.userRepository.save(user);

    // Create verification token
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiration

    const verification = this.emailVerificationRepository.create({
      userId: user.id,
      token,
      expiresAt,
    });

    await this.emailVerificationRepository.save(verification);

    // Send verification email
    await this.emailService.sendVerificationEmail(user.email, user.fullName, token);

    return { message: 'Registration successful. Please check your email to verify your account.' };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException('Please verify your email before logging in');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account has been deactivated');
    }

    return user;
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string; user: any }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const access_token = this.jwtService.sign(payload);

    try {
      // Store token in Redis with expiration
      await this.redisService.set(`auth:${user.id}`, access_token, 7 * 24 * 60 * 60); // 7 days
    } catch (error) {
      // Log error but don't fail login if Redis is unavailable
      this.logger.warn(`Failed to store token in Redis: ${error.message}`);
      // The JWT token will still work for authentication based on signature validation
    }

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    const verification = await this.emailVerificationRepository.findOne({
      where: { token },
      relations: ['user'],
    });

    if (!verification) {
      throw new BadRequestException('Invalid verification token');
    }

    if (verification.used) {
      throw new BadRequestException('Verification token already used');
    }

    if (new Date() > verification.expiresAt) {
      throw new BadRequestException('Verification token expired');
    }

    // Update user
    verification.user.emailVerified = true;
    await this.userRepository.save(verification.user);

    // Mark verification as used
    verification.used = true;
    await this.emailVerificationRepository.save(verification);

    return { message: 'Email verified successfully. You can now login.' };
  }

  async logout(userId: string): Promise<{ message: string }> {
    try {
      // Remove token from Redis
      await this.redisService.del(`auth:${userId}`);
    } catch (error) {
      // Log error but don't fail logout if Redis is unavailable
      this.logger.warn(`Failed to remove token from Redis: ${error.message}`);
    }
    return { message: 'Logged out successfully' };
  }

  async validateToken(userId: string, token: string): Promise<boolean> {
    const storedToken = await this.redisService.get(`auth:${userId}`);
    return storedToken === token;
  }
}
