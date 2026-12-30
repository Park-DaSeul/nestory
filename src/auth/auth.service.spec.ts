import { AuthService } from './auth.service.js';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { type AuthTokens, issueTokens } from './auth.util.js';

vi.mock('bcrypt', () => ({
  compare: vi.fn<(data: string | Buffer, encrypted: string) => Promise<boolean>>(),
}));

vi.mock('./auth.util.js', () => ({
  issueTokens: vi.fn<(jwtService: JwtService, userId: string, email: string) => Promise<AuthTokens>>(),
}));

describe('AuthService 유닛 테스트', () => {
  let service: AuthService;
  let usersServiceMock: {
    findByEmail: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
  };
  let jwtServiceMock: Partial<JwtService>;

  // id 생성
  const userId = randomUUID();

  const mockUser = {
    id: userId,
    email: 'test@example.com',
    password: 'hashed-password',
  };
  const mockTokens: AuthTokens = {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    usersServiceMock = {
      findByEmail: vi.fn(),
      findById: vi.fn(),
    };
    jwtServiceMock = {};

    service = new AuthService(usersServiceMock as unknown as UsersService, jwtServiceMock as unknown as JwtService);
  });

  // 로그인
  describe('login', () => {
    const baseDto = { email: mockUser.email, password: 'plain-password' };

    it('이메일과 비밀번호가 일치하면 토큰을 발급해 반환해야 한다', async () => {
      const dto = { ...baseDto };
      usersServiceMock.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockImplementation(async () => true);
      vi.mocked(issueTokens).mockResolvedValue(mockTokens);

      const result = await service.login(dto);

      expect(usersServiceMock.findByEmail).toHaveBeenCalledWith(dto.email);
      expect(bcrypt.compare).toHaveBeenCalledWith(dto.password, mockUser.password);
      expect(issueTokens).toHaveBeenCalledWith(jwtServiceMock, mockUser.id, mockUser.email);
      expect(result).toEqual(mockTokens);
    });

    it('이메일이 없으면 UnauthorizedException을 던져야 한다', async () => {
      const dto = { ...baseDto, email: 'unknown@example.com' };
      usersServiceMock.findByEmail.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(issueTokens).not.toHaveBeenCalled();
    });

    it('비밀번호가 일치하지 않으면 UnauthorizedException을 던져야 한다', async () => {
      const dto = { ...baseDto, password: 'wrong-password' };
      usersServiceMock.findByEmail.mockResolvedValue(mockUser);
      vi.mocked(bcrypt.compare).mockImplementation(async () => false);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
      expect(issueTokens).not.toHaveBeenCalled();
    });
  });

  // 토큰 재발급
  describe('refresh', () => {
    it('유효한 사용자면 새 토큰을 발급해 반환해야 한다', async () => {
      usersServiceMock.findById.mockResolvedValue(mockUser);
      vi.mocked(issueTokens).mockResolvedValue(mockTokens);

      const result = await service.refresh(userId);

      expect(usersServiceMock.findById).toHaveBeenCalledWith(userId);
      expect(issueTokens).toHaveBeenCalledWith(jwtServiceMock, mockUser.id, mockUser.email);
      expect(result).toEqual(mockTokens);
    });

    it('사용자가 없으면 UnauthorizedException을 던져야 한다', async () => {
      usersServiceMock.findById.mockResolvedValue(null);

      await expect(service.refresh(userId)).rejects.toThrow(UnauthorizedException);
      expect(issueTokens).not.toHaveBeenCalled();
    });

    it('usersService.findById가 NotFoundException을 던지면 그대로 전파해야 한다', async () => {
      usersServiceMock.findById.mockRejectedValue(new NotFoundException('사용자를 찾을 수 없습니다.'));

      await expect(service.refresh(userId)).rejects.toThrow(NotFoundException);
      expect(issueTokens).not.toHaveBeenCalled();
    });
  });
});
