import { ClothingOwnersService } from './clothing-owners.service.js';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClothingOwnersRepository } from './clothing-owners.repository.js';
import { randomUUID } from 'node:crypto';

describe('ClothingOwnersService 유닛 테스트', () => {
  let service: ClothingOwnersService;
  let repositoryMock: {
    findAllByUserId: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  // id 생성
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const clothingOwnerId = randomUUID();
  const nonClothingOwnerId = randomUUID();
  const createId = randomUUID();

  const mockClothingOwner = {
    id: clothingOwnerId,
    name: '기존 이름',
    createdAt: new Date('2026-12-05T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
    userId: userId,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    repositoryMock = {
      findAllByUserId: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    service = new ClothingOwnersService(repositoryMock as unknown as ClothingOwnersRepository);
  });

  // 모든 조회
  describe('findAllByUserId', () => {
    it('자신의 옷 주인 목록을 반환해야 한다', async () => {
      repositoryMock.findAllByUserId.mockResolvedValue([mockClothingOwner]);

      const result = await service.findAllByUserId(userId);

      expect(repositoryMock.findAllByUserId).toHaveBeenCalledTimes(1);
      expect(repositoryMock.findAllByUserId).toHaveBeenCalledWith(userId);
      expect(result).toEqual([mockClothingOwner]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('자신의 존재하는 ID면 옷 주인을 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingOwner);

      const result = await service.findById(clothingOwnerId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingOwnerId);
      expect(result).toEqual(mockClothingOwner);
    });

    it('옷 주인이 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonClothingOwnerId, userId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonClothingOwnerId);
    });

    it('다른 사용자의 옷 주인이면 ForbiddenException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingOwner);

      await expect(service.findById(clothingOwnerId, otherUserId)).rejects.toThrow(ForbiddenException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingOwnerId);
    });
  });

  // 생성
  describe('create', () => {
    it('생성 데이터를 전달해 옷 주인을 생성하고 결과를 반환해야 한다', async () => {
      const dto = { name: '생성 이름' };
      const created = { id: createId, userId, ...dto };
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(userId, dto);
      const input = { ...dto, userId };

      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(created);
    });
  });

  // 수정
  describe('update', () => {
    it('수정 데이터를 전달해 옷 주인을 수정하고 결과를 반환해야 한다', async () => {
      const dto = { name: '수정 이름' };
      const updated = { ...mockClothingOwner, ...dto };
      repositoryMock.findById.mockResolvedValue(mockClothingOwner);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(clothingOwnerId, userId, dto);
      const input = { ...dto };

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingOwnerId);
      expect(repositoryMock.update).toHaveBeenCalledWith(clothingOwnerId, input);
      expect(result).toEqual(updated);
    });

    it('name이 undefined면 빈 객체로 수정 요청을 해야 한다', async () => {
      const dto = {};
      repositoryMock.findById.mockResolvedValue(mockClothingOwner);
      repositoryMock.update.mockResolvedValue(mockClothingOwner);

      const result = await service.update(clothingOwnerId, userId, dto);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingOwnerId);
      expect(repositoryMock.update).toHaveBeenCalledWith(clothingOwnerId, {});
      expect(result).toEqual(mockClothingOwner);
    });
  });

  // 삭제
  describe('delete', () => {
    it('자신의 옷 주인을 삭제하고 결과를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingOwner);
      repositoryMock.delete.mockResolvedValue(mockClothingOwner);

      const result = await service.delete(clothingOwnerId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingOwnerId);
      expect(repositoryMock.delete).toHaveBeenCalledWith(clothingOwnerId);
      expect(result).toEqual(mockClothingOwner);
    });
  });
});
