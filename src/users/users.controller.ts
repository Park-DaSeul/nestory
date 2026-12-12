import { Body, Controller, Delete, Get, Patch, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { createUserSchema, updateUserSchema, type CreateUserDto, type UpdateUserDto } from './users.schema.js';
import { JwtCookieAuthGuard } from '../common/guards/jwt-cookie-auth.guard.js';
import { CurrentUser, type AuthUser } from '../common/decorators/current-user.decorator.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 내 정보 조회
  @Get('me')
  @UseGuards(JwtCookieAuthGuard)
  async getMe(@CurrentUser() user: AuthUser | undefined) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }
    return await this.usersService.findById(user.id);
  }

  // 생성
  @Post()
  async create(@Body(new ZodValidationPipe(createUserSchema)) body: CreateUserDto) {
    return await this.usersService.create(body);
  }

  // 내 정보 수정
  @Patch('me')
  @UseGuards(JwtCookieAuthGuard)
  async updateMe(
    @CurrentUser() user: AuthUser | undefined,
    @Body(new ZodValidationPipe(updateUserSchema)) body: UpdateUserDto,
  ) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }
    return await this.usersService.update(user.id, body);
  }

  // 내 계정 삭제
  @Delete('me')
  @UseGuards(JwtCookieAuthGuard)
  async deleteMe(@CurrentUser() user: AuthUser | undefined) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }
    return await this.usersService.delete(user.id);
  }
}
