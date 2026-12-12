import type { CookieOptions, Response } from 'express';
import type { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const ACCESS_COOKIE_NAME = 'access_token';
export const REFRESH_COOKIE_NAME = 'refresh_token';

function getBaseCookieOptions(): CookieOptions {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
  };
}

function parseDurationToSeconds(rawValue: string | undefined, fallbackSeconds: number): number {
  if (!rawValue) {
    return fallbackSeconds;
  }

  const trimmed = rawValue.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  const match = /^(\d+)([smhd])$/.exec(trimmed);
  if (!match) {
    return fallbackSeconds;
  }

  const amount = Number(match[1]);
  const unit = match[2];

  switch (unit) {
    case 's':
      return amount;
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 60 * 60;
    case 'd':
      return amount * 60 * 60 * 24;
    default:
      return fallbackSeconds;
  }
}

function getAccessExpiresInSeconds(): number {
  return parseDurationToSeconds(process.env.JWT_ACCESS_EXPIRES_IN, 60 * 60);
}

function getRefreshExpiresInSeconds(): number {
  return parseDurationToSeconds(process.env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60);
}

export async function issueTokens(jwtService: JwtService, userId: string, email?: string): Promise<AuthTokens> {
  const payload = {
    sub: userId,
    ...(email !== undefined ? { email } : {}),
  };

  const [accessToken, refreshToken] = await Promise.all([
    jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET ?? '',
      expiresIn: getAccessExpiresInSeconds(),
    }),
    jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET ?? '',
      expiresIn: getRefreshExpiresInSeconds(),
    }),
  ]);

  return { accessToken, refreshToken };
}

export function setAuthCookies(res: Response, tokens: AuthTokens): void {
  const baseOptions = getBaseCookieOptions();

  res.cookie(ACCESS_COOKIE_NAME, tokens.accessToken, {
    ...baseOptions,
    maxAge: getAccessExpiresInSeconds() * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    ...baseOptions,
    maxAge: getRefreshExpiresInSeconds() * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  const baseOptions = getBaseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, baseOptions);
  res.clearCookie(REFRESH_COOKIE_NAME, baseOptions);
}

// 비밀 번호 해싱
const BCRYPT_SALT_ROUNDS = 10;

export async function hashPassword(plainPassword: string): Promise<string> {
  return await bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}
