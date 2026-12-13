import { Body, Controller, HttpCode, HttpStatus, Post, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { type LoginDto, loginSchema } from './auth.schema.js';
import { JwtCookieAuthGuard } from '../common/guards/jwt-cookie-auth.guard.js';
import { JwtRefreshCookieAuthGuard } from '../common/guards/jwt-refresh-cookie-auth.guard.js';
import { type AuthUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { clearAuthCookies, setAuthCookies } from './auth.util.js';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // 로그인
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body(new ZodValidationPipe(loginSchema)) body: LoginDto, @Res({ passthrough: true }) res: Response) {
    const tokens = await this.authService.login(body);
    setAuthCookies(res, tokens);
    return { message: '로그인되었습니다.' };
  }

  // 토큰 재발급
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshCookieAuthGuard)
  async refresh(@CurrentUser() user: AuthUser | undefined, @Res({ passthrough: true }) res: Response) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    const tokens = await this.authService.refresh(user.id);
    setAuthCookies(res, tokens);
    return { message: '토큰이 재발급되었습니다.' };
  }

  // 로그아웃
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtCookieAuthGuard)
  async logout(@CurrentUser() user: AuthUser | undefined, @Res({ passthrough: true }) res: Response) {
    if (!user) {
      throw new UnauthorizedException('인증 정보가 없습니다.');
    }

    clearAuthCookies(res);
    return { message: '로그아웃되었습니다.' };
  }
}
