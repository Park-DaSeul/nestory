import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import type { AuthUser } from '../../common/decorators/current-user.decorator.js';

interface JwtPayload {
  sub: string;
  email?: string;
}

interface RequestWithCookies {
  headers?: { cookie?: string };
  cookies?: Record<string, unknown>;
}

const REFRESH_COOKIE_NAME = 'refresh_token';

function extractCookieValue(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      continue;
    }
    const key = trimmed.slice(0, eqIndex).trim();
    if (key === name) {
      return decodeURIComponent(trimmed.slice(eqIndex + 1).trim());
    }
  }

  return undefined;
}

function extractRefreshTokenFromCookie(req: RequestWithCookies): string | null {
  if (typeof req.cookies?.[REFRESH_COOKIE_NAME] === 'string') {
    return req.cookies[REFRESH_COOKIE_NAME];
  }
  return extractCookieValue(req.headers?.cookie, REFRESH_COOKIE_NAME) ?? null;
}

@Injectable()
export class JwtRefreshCookieStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor() {
    super({
      jwtFromRequest: extractRefreshTokenFromCookie,
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_REFRESH_SECRET ?? '',
    });
  }

  validate(payload: JwtPayload): AuthUser {
    if (!payload.sub) {
      throw new UnauthorizedException('유효하지 않은 리프레시 토큰 페이로드입니다.');
    }

    return {
      id: payload.sub,
      ...(payload.email !== undefined ? { email: payload.email } : {}),
    };
  }
}
