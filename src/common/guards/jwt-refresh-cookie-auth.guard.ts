import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { AuthUser } from '../decorators/current-user.decorator.js';

@Injectable()
export class JwtRefreshCookieAuthGuard extends AuthGuard('jwt-refresh') {
  override handleRequest<TUser = AuthUser>(
    err: unknown,
    user: AuthUser | false | null,
    _info: unknown,
    _context: ExecutionContext,
  ): TUser {
    if (err || !user) {
      throw err instanceof UnauthorizedException
        ? err
        : new UnauthorizedException('만료되었거나 유효하지 않은 리프레시 토큰입니다.');
    }

    return user as TUser;
  }
}
