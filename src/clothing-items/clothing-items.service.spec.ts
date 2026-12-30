import { ClothingItemsService } from './clothing-items.service.js';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ClothingItemsRepository } from './clothing-items.repository.js';
import type { ImagesService } from '../images/images.service.js';
import { Category, Season } from '../generated/prisma/client.js';
import { randomUUID } from 'node:crypto';

describe('ClothingItemsService 유닛 테스트', () => {
  let service: ClothingItemsService;
  let repositoryMock: {
    findAllByUserId: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let imagesServiceMock: {
    assertAttachable: ReturnType<typeof vi.fn>;
  };

  // id 생성
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const clothingItemId = randomUUID();
  const nonClothingItemId = randomUUID();
  const createId = randomUUID();
  const imageId = randomUUID();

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
    vi.clearAllMocks();

    repositoryMock = {
      findAllByUserId: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    imagesServiceMock = {
      assertAttachable: vi.fn(),
    };

    service = new ClothingItemsService(
      repositoryMock as unknown as ClothingItemsRepository,
      imagesServiceMock as unknown as ImagesService,
    );
  });

  // 모든 조회
  describe('findAllByUserId', () => {
    it('자신의 의류 아이템 목록을 반환해야 한다', async () => {
      repositoryMock.findAllByUserId.mockResolvedValue([mockClothingItem]);

      const result = await service.findAllByUserId(userId);

      expect(repositoryMock.findAllByUserId).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockClothingItem]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('자신의 존재하는 ID면 의류 아이템을 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingItem);

      const result = await service.findById(clothingItemId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingItemId);
      expect(result).toEqual(mockClothingItem);
    });

    it('아이템이 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonClothingItemId, userId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonClothingItemId);
    });

    it('다른 사용자의 아이템이면 ForbiddenException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingItem);

      await expect(service.findById(clothingItemId, otherUserId)).rejects.toThrow(ForbiddenException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingItemId);
    });
  });

  // 생성
  describe('create', () => {
    const baseDto = {
      name: '생성 이름',
      category: Category.BOTTOM,
      subCategory: '생성 서브 카테고리',
      color: '생성 색상',
      seasons: [Season.SPRING, Season.FALL],
      memo: '생성 메모',
      clothingOwnerId: null,
      storageLocationId: null,
    };

    it('생성 데이터를 전달해 의류 아이템을 생성하고 결과를 반환해야 한다', async () => {
      const dto = { ...baseDto };
      const created = { id: createId, ...dto };
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(userId, dto);
      const input = { ...dto, userId };

      expect(imagesServiceMock.assertAttachable).not.toHaveBeenCalled();
      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(created);
    });

    it('imageId가 있으면 연결 가능 여부를 검증한 뒤 의류 아이템을 생성하고 결과를 반환해야 한다', async () => {
      const dto = { ...baseDto, imageId };
      const created = { id: createId, ...dto };
      imagesServiceMock.assertAttachable.mockResolvedValue(undefined);
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(userId, dto);
      const input = { ...dto, userId };

      expect(imagesServiceMock.assertAttachable).toHaveBeenCalledWith(userId, imageId);
      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(created);
    });

    it('imageId 검증이 실패하면 DB 생성을 중단해야 한다', async () => {
      const dto = { ...baseDto, imageId };
      imagesServiceMock.assertAttachable.mockRejectedValue(new NotFoundException('이미지 없음'));

      await expect(service.create(userId, dto)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.create).not.toHaveBeenCalled();
    });
  });

  // 수정
  describe('update', () => {
    it('수정 데이터를 전달해 의류 아이템을 수정하고 결과를 반환해야 한다', async () => {
      const dto = {
        name: '수정 이름',
        category: Category.OUTER,
        subCategory: '코트',
        color: '블랙',
        seasons: [Season.WINTER],
        memo: '수정 메모',
        isAvailable: false,
        clothingOwnerId: randomUUID(),
        storageLocationId: randomUUID(),
      };
      const updated = { ...mockClothingItem, ...dto };
      repositoryMock.findById.mockResolvedValue(mockClothingItem);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(clothingItemId, userId, dto);
      const input = { ...dto };

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingItemId);
      expect(imagesServiceMock.assertAttachable).not.toHaveBeenCalled();
      expect(repositoryMock.update).toHaveBeenCalledWith(clothingItemId, input);
      expect(result).toEqual(updated);
    });

    it('imageId가 있으면 현재 아이템 ID와 함께 검증한 뒤 의류 아이템을 수정하고 반환해야 한다', async () => {
      const dto = { name: '수정 이름', imageId };
      const updated = { ...mockClothingItem, ...dto };
      repositoryMock.findById.mockResolvedValue(mockClothingItem);
      imagesServiceMock.assertAttachable.mockResolvedValue(undefined);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(clothingItemId, userId, dto);

      expect(imagesServiceMock.assertAttachable).toHaveBeenCalledWith(userId, imageId, clothingItemId);
      expect(repositoryMock.update).toHaveBeenCalledWith(clothingItemId, dto);
      expect(result).toEqual(updated);
    });

    it('imageId 검증이 실패하면 DB 수정을 중단해야 한다', async () => {
      const dto = { imageId };
      repositoryMock.findById.mockResolvedValue(mockClothingItem);
      imagesServiceMock.assertAttachable.mockRejectedValue(new ForbiddenException('다른 아이템에 연결된 이미지'));

      await expect(service.update(clothingItemId, userId, dto)).rejects.toThrow(ForbiddenException);
      expect(repositoryMock.update).not.toHaveBeenCalled();
    });

    it('수정 필드가 모두 undefined면 빈 객체로 Repository에 전달해야 한다', async () => {
      const dto = {};
      repositoryMock.findById.mockResolvedValue(mockClothingItem);
      repositoryMock.update.mockResolvedValue(mockClothingItem);

      const result = await service.update(clothingItemId, userId, dto);

      expect(imagesServiceMock.assertAttachable).not.toHaveBeenCalled();
      expect(repositoryMock.update).toHaveBeenCalledWith(clothingItemId, {});
      expect(result).toEqual(mockClothingItem);
    });
  });

  // 삭제
  describe('delete', () => {
    it('자신의 의류 아이템을 삭제하고 결과를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockClothingItem);
      repositoryMock.delete.mockResolvedValue(mockClothingItem);

      const result = await service.delete(clothingItemId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(clothingItemId);
      expect(repositoryMock.delete).toHaveBeenCalledWith(clothingItemId);
      expect(result).toEqual(mockClothingItem);
    });
  });
});
