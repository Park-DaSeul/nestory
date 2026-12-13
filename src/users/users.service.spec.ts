import { UsersService } from './users.service.js';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { UsersRepository } from './users.repository.js';
import { hashPassword } from '../auth/auth.util.js';

vi.mock('../auth/auth.util.js', () => ({
  hashPassword: vi.fn(),
}));

describe('UsersService 유닛 테스트', () => {
  let service: UsersService;
  let repositoryMock: {
    findAll: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findByEmail: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  // id 생성
  const userId = randomUUID();
  const nonUserId = randomUUID();
  const createId = randomUUID();

  const mockUser = {
    id: userId,
    email: 'test@example.com',
    password: 'hashed-password',
    nickname: '기존 닉네임',
    createdAt: new Date('2026-12-05T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    repositoryMock = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByEmail: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    service = new UsersService(repositoryMock as unknown as UsersRepository);
  });

  // 모든 조회
  describe('findAll', () => {
    it('사용자 목록을 반환해야 한다', async () => {
      repositoryMock.findAll.mockResolvedValue([mockUser]);

      const result = await service.findAll();

      expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockUser]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('존재하는 ID면 사용자를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockUser);

      const result = await service.findById(userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('사용자가 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonUserId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonUserId);
    });
  });

  // 이메일 조회
  describe('findByEmail', () => {
    it('이메일로 사용자를 조회해 반환해야 한다', async () => {
      repositoryMock.findByEmail.mockResolvedValue(mockUser);

      const result = await service.findByEmail(mockUser.email);

      expect(repositoryMock.findByEmail).toHaveBeenCalledWith(mockUser.email);
      expect(result).toEqual(mockUser);
    });
  });

  // 생성
  describe('create', () => {
    it('생성 데이터를 전달해 사용자를 생성하고 결과를 반환해야 한다', async () => {
      const dto = {
        email: 'new@example.com',
        password: 'new-password',
        nickname: '생성 닉네임',
      };
      const hashed = 'hashed-new-password';
      const created = { id: createId, ...dto };

      repositoryMock.findByEmail.mockResolvedValue(null);
      vi.mocked(hashPassword).mockResolvedValue(hashed);
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(dto);
      const input = { ...dto, password: hashed };

      expect(repositoryMock.findByEmail).toHaveBeenCalledWith(dto.email);
      expect(hashPassword).toHaveBeenCalledWith(dto.password);
      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(created);
    });

    it('이미 사용 중인 이메일이면 ConflictException을 던져야 한다', async () => {
      const dto = {
        email: mockUser.email,
        password: 'new-password',
        nickname: '생성 닉네임',
      };
      repositoryMock.findByEmail.mockResolvedValue(mockUser);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(hashPassword).not.toHaveBeenCalled();
      expect(repositoryMock.create).not.toHaveBeenCalled();
    });
  });

  // 수정
  describe('update', () => {
    it('수정 데이터를 전달해 사용자를 수정하고 결과를 반환해야 한다', async () => {
      const dto = { password: 'new-password', nickname: '수정 닉네임' };
      const hashed = 'hashed-new-password';
      const updated = { ...mockUser, ...dto };

      repositoryMock.findById.mockResolvedValue(mockUser);
      vi.mocked(hashPassword).mockResolvedValue(hashed);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(userId, dto);
      const input = { ...dto, password: hashed };

      expect(repositoryMock.findById).toHaveBeenCalledWith(userId);
      expect(hashPassword).toHaveBeenCalledWith(dto.password);
      expect(repositoryMock.update).toHaveBeenCalledWith(userId, input);
      expect(result).toEqual(updated);
    });

    it('비밀번호만 수정면 비밀번호만 해싱해 수정하고 결과를 반환해야 한다', async () => {
      const dto = { password: 'new-password' };
      const hashed = 'hashed-new-password';
      const updated = { ...mockUser, ...dto };

      repositoryMock.findById.mockResolvedValue(mockUser);
      vi.mocked(hashPassword).mockResolvedValue(hashed);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(userId, dto);
      const input = { password: hashed };

      expect(repositoryMock.findById).toHaveBeenCalledWith(userId);
      expect(hashPassword).toHaveBeenCalledWith(dto.password);
      expect(repositoryMock.update).toHaveBeenCalledWith(userId, input);
      expect(result).toEqual(updated);
    });

    it('비밀번호 없이 수정하면 해싱 없이 수정하고 결과를 반환해야 한다', async () => {
      const dto = { nickname: '수정 닉네임' };
      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.update.mockResolvedValue(mockUser);

      const result = await service.update(userId, dto);
      const input = { ...dto };

      expect(repositoryMock.findById).toHaveBeenCalledWith(userId);
      expect(hashPassword).not.toHaveBeenCalled();
      expect(repositoryMock.update).toHaveBeenCalledWith(userId, input);
      expect(result).toEqual(mockUser);
    });
  });

  // 삭제
  describe('delete', () => {
    it('사용자를 삭제하고 결과를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockUser);
      repositoryMock.delete.mockResolvedValue(mockUser);

      const result = await service.delete(userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(userId);
      expect(repositoryMock.delete).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });
  });
});
