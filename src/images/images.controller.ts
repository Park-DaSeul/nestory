import { Body, Controller, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ImagesService } from './images.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { type CreateImageDto, createImageSchema } from './images.schema.js';
import { JwtCookieAuthGuard } from '../common/guards/jwt-cookie-auth.guard.js';
import { type AuthUser, CurrentUser } from '../common/decorators/current-user.decorator.js';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  // Cloudinary 업로드 서명 발급
  @Post('signature')
  @UseGuards(JwtCookieAuthGuard)
  async createSignature(@CurrentUser() user: AuthUser | undefined) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }
    return await this.imagesService.createUploadSignature(user.id);
  }

  // 생성
  @Post()
  @UseGuards(JwtCookieAuthGuard)
  async create(
    @CurrentUser() user: AuthUser | undefined,
    @Body(new ZodValidationPipe(createImageSchema)) body: CreateImageDto,
  ) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }
    return await this.imagesService.create(user.id, body);
  }
}
