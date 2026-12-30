import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ClothingOwnersService } from './clothing-owners.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  type CreateClothingOwnerDto,
  createClothingOwnerSchema,
  type UpdateClothingOwnerDto,
  updateClothingOwnerSchema,
} from './clothing-owners.schema.js';
import { JwtCookieAuthGuard } from '../common/guards/jwt-cookie-auth.guard.js';
import { type AuthUser, CurrentUser } from '../common/decorators/current-user.decorator.js';

@Controller('clothing-owners')
export class ClothingOwnersController {
  constructor(private readonly clothingOwnersService: ClothingOwnersService) {}

  // 모든 조회
  @Get()
  @UseGuards(JwtCookieAuthGuard)
  async findAllByUserId(@CurrentUser() user: AuthUser | undefined) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    return await this.clothingOwnersService.findAllByUserId(user.id);
  }

  // 특정 조회
  @Get(':id')
  @UseGuards(JwtCookieAuthGuard)
  async findById(@CurrentUser() user: AuthUser | undefined, @Param('id', ParseUUIDPipe) id: string) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    return await this.clothingOwnersService.findById(id, user.id);
  }

  // 생성
  @Post()
  @UseGuards(JwtCookieAuthGuard)
  async create(
    @CurrentUser() user: AuthUser | undefined,
    @Body(new ZodValidationPipe(createClothingOwnerSchema)) body: CreateClothingOwnerDto,
  ) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    return await this.clothingOwnersService.create(user.id, body);
  }

  // 수정
  @Patch(':id')
  @UseGuards(JwtCookieAuthGuard)
  async update(
    @CurrentUser() user: AuthUser | undefined,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateClothingOwnerSchema)) body: UpdateClothingOwnerDto,
  ) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    return await this.clothingOwnersService.update(id, user.id, body);
  }

  // 삭제
  @Delete(':id')
  @UseGuards(JwtCookieAuthGuard)
  async delete(@CurrentUser() user: AuthUser | undefined, @Param('id', ParseUUIDPipe) id: string) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    return await this.clothingOwnersService.delete(id, user.id);
  }
}
