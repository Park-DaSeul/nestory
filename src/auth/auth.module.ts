import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtCookieStrategy } from './strategies/jwt-cookie.strategy.js';
import { JwtRefreshCookieStrategy } from './strategies/jwt-refresh-cookie.strategy.js';

@Module({
  imports: [UsersModule, PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtCookieStrategy, JwtRefreshCookieStrategy],
  exports: [AuthService],
})
export class AuthModule {}
