import { ClothingItemsService } from './clothing-items.service.js';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ClothingItemsRepository } from './clothing-items.repository.js';
import { Category, Season } from '../generated/prisma/client.js';
import { randomUUID } from 'node:crypto';

describe('ClothingItemsService 유닛 테스트', () => {
  let service: ClothingItemsService;
  let repositoryMock: {
    findAll: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  // id 생성
  const userId = randomUUID();
  const clothingItemId = randomUUID();
  const nonClothingItemId = randomUUID();
  const createId = randomUUID();

  const mockClothingItem = {
    id: clothingItemId,
    name: '기존 이름',
    category: Category.TOP,
    subCategory: '기존 서브 카테고리',
    color: '기존 색상',
    seasons: [Season.SPRING, Season.SUMMER],
    memo: null,
    isAvailable: true,
    createdAt: new Date('2026-12-05T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
    userId: userId,
    clothingOwnerId: null,
    storageLocationId: null,
  };

  beforeEach(() => {
    repositoryMock = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    service = new ClothingItemsService(repositoryMock as unknown as ClothingItemsRepository);
  });

  // 모든 조회
  describe('findAll', () => {
    it('의류 아이템 목록을 반환해야 한다', async () => {
      repositoryMock.findAll.mockResolvedValue([mockClothingItem]);

      const result = await service.findAll();

      expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockClothingItem]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('존재하는 ID면 의류 아이템을 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingItem);

      const result = await service.findById(clothingItemId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingItemId);
      expect(result).toEqual(mockClothingItem);
    });

    it('아이템이 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonClothingItemId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonClothingItemId);
    });
  });

  // 생성
  describe('create', () => {
    it('생성 데이터를 전달해 의류 아이템을 생성하고 결과를 반환해야 한다', async () => {
      const dto = {
        name: '생성 이름',
        category: Category.BOTTOM,
        subCategory: '생성 서브 카테고리',
        color: '생성 색상',
        seasons: [Season.SPRING, Season.FALL],
        memo: '생성 메모',
        clothingOwnerId: null,
        storageLocationId: null,
      };
      const created = { id: createId, ...dto };
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(userId, dto);

      expect(repositoryMock.create).toHaveBeenCalledWith(userId, dto);
      expect(result).toEqual(created);
    });
  });

  // 수정
  describe('update', () => {
    it('ID와 수정 데이터를 전달해 수정된 의류 아이템을 반환해야 한다', async () => {
      const dto = { name: '수정 이름', memo: '수정 메모' };
      const updated = { ...mockClothingItem, ...dto };
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(clothingItemId, dto);

      expect(repositoryMock.update).toHaveBeenCalledWith(clothingItemId, dto);
      expect(result).toEqual(updated);
    });
  });

  // 삭제
  describe('delete', () => {
    it('ID를 전달해 삭제된 의류 아이템을 반환해야 한다', async () => {
      repositoryMock.delete.mockResolvedValue(mockClothingItem);

      const result = await service.delete(clothingItemId);

      expect(repositoryMock.delete).toHaveBeenCalledWith(clothingItemId);
      expect(result).toEqual(mockClothingItem);
    });
  });
});
