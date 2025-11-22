import { Controller, Get, Put, Body, UseGuards, Req, Render } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  async getProfile(@Req() req) {
    return this.userService.getProfile(req.user.sub);
  }

  @Put('profile')
  async updateProfile(@Req() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.userService.updateProfile(req.user.sub, updateProfileDto);
  }

  @Get('profile-page')
  @Render('profile')
  async profilePage(@Req() req) {
    const profile = await this.userService.getProfile(req.user.sub);
    return {
      title: 'My Profile',
      user: req.user,
      profile,
    };
  }
}
