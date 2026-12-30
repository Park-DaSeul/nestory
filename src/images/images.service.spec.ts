import { ImagesService } from './images.service.js';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ImagesRepository } from './images.repository.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { randomUUID } from 'node:crypto';

describe('ImagesService 유닛 테스트', () => {
  let service: ImagesService;
  let repositoryMock: {
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    findOrphansOlderThan: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let cloudinaryServiceMock: {
    createUploadSignature: ReturnType<typeof vi.fn>;
    moveFromTemp: ReturnType<typeof vi.fn>;
    deleteAsset: ReturnType<typeof vi.fn>;
  };

  // id 생성
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const imageId = randomUUID();
  const nonImageId = randomUUID();
  const createId = randomUUID();
  const clothingItemId = randomUUID();
  const otherClothingItemId = randomUUID();

  const mockImage = {
    id: imageId,
    userId,
    key: `nestory/items/${userId}/sample.png`,
    fileUrl: `https://res.cloudinary.com/demo/image/upload/v1/nestory/items/${userId}/sample.png`,
    clothingItemId: null as string | null,
    createdAt: new Date('2026-12-05T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    repositoryMock = {
      findById: vi.fn(),
      create: vi.fn(),
      findOrphansOlderThan: vi.fn(),
      delete: vi.fn(),
    };

    cloudinaryServiceMock = {
      createUploadSignature: vi.fn(),
      moveFromTemp: vi.fn(),
      deleteAsset: vi.fn(),
    };

    service = new ImagesService(
      repositoryMock as unknown as ImagesRepository,
      cloudinaryServiceMock as unknown as CloudinaryService,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // 업로드 서명 발급
  describe('createUploadSignature', () => {
    it('Cloudinary 업로드 서명 결과를 반환해야 한다', () => {
      const signatureResult = {
        cloudName: 'demo',
        apiKey: 'key',
        timestamp: 1700000000,
        folder: 'nestory/temp',
        allowedFormats: 'jpg,jpeg,png,webp',
        signature: 'sig',
      };
      cloudinaryServiceMock.createUploadSignature.mockReturnValue(signatureResult);

      const result = service.createUploadSignature(userId);

      expect(cloudinaryServiceMock.createUploadSignature).toHaveBeenCalledTimes(1);
      expect(result).toEqual(signatureResult);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('자신의 존재하는 ID면 이미지를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockImage);

      const result = await service.findById(imageId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(imageId);
      expect(result).toEqual(mockImage);
    });

    it('이미지가 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonImageId, userId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonImageId);
    });

    it('다른 사용자의 이미지면 ForbiddenException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockImage);

      await expect(service.findById(imageId, otherUserId)).rejects.toThrow(ForbiddenException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(imageId);
    });
  });

  // 생성
  describe('create', () => {
    const baseDto = {
      key: 'nestory/temp/sample.png',
      fileUrl: 'https://res.cloudinary.com/demo/image/upload/v1/nestory/temp/sample.png',
      clothingItemId: null,
    };
    const moved = {
      publicId: `nestory/items/${userId}/sample.png`,
      secureUrl: `https://res.cloudinary.com/demo/image/upload/v1/nestory/items/${userId}/sample.png`,
    };

    it('임시 폴더 이미지를 이동한 뒤 DB에 등록하고 반환해야 한다', async () => {
      const dto = { ...baseDto };
      const created = { id: createId, ...dto, key: moved.publicId, fileUrl: moved.secureUrl, clothingItemId: null };
      cloudinaryServiceMock.moveFromTemp.mockResolvedValue(moved);
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(userId, dto);
      const input = { userId, key: moved.publicId, fileUrl: moved.secureUrl, clothingItemId: null };

      expect(cloudinaryServiceMock.moveFromTemp).toHaveBeenCalledWith(dto.key, `items/${userId}`);
      expect(repositoryMock.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(created);
    });

    it('DB 저장이 실패하면 이동된 자산을 보상 삭제하고 원본 예외를 던져야 한다', async () => {
      const dto = { ...baseDto };
      cloudinaryServiceMock.moveFromTemp.mockResolvedValue(moved);
      repositoryMock.create.mockRejectedValue(new Error('DB insert failed'));
      cloudinaryServiceMock.deleteAsset.mockResolvedValue(undefined);

      await expect(service.create(userId, dto)).rejects.toThrow(Error);
      expect(cloudinaryServiceMock.deleteAsset).toHaveBeenCalledWith(moved.publicId);
    });

    it('DB 저장 실패 후 보상 삭제도 실패하면 원본 예외를 유지해야 한다', async () => {
      const dto = { ...baseDto };
      cloudinaryServiceMock.moveFromTemp.mockResolvedValue(moved);
      repositoryMock.create.mockRejectedValue(new Error('DB insert failed'));
      cloudinaryServiceMock.deleteAsset.mockRejectedValue(new Error('Cloudinary delete failed'));

      await expect(service.create(userId, dto)).rejects.toThrow(Error);
      expect(cloudinaryServiceMock.deleteAsset).toHaveBeenCalledWith(moved.publicId);
    });
  });

  // 고아 이미지 정리
  describe('cleanupOrphanImages', () => {
    const orphan1 = { id: randomUUID(), key: 'nestory/items/u1/1.png' };
    const orphan2 = { id: randomUUID(), key: 'nestory/items/u1/2.png' };

    it('기준 시각 이전의 고아 이미지를 삭제하고 삭제 건수를 반환해야 한다', async () => {
      vi.useFakeTimers();
      const now = new Date('2026-12-25T10:00:00.000Z');
      vi.setSystemTime(now);

      repositoryMock.findOrphansOlderThan.mockResolvedValue([orphan1, orphan2]);
      cloudinaryServiceMock.deleteAsset.mockResolvedValue(undefined);
      repositoryMock.delete.mockResolvedValue(undefined);

      const result = await service.cleanupOrphanImages(24);

      const expectedCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      expect(repositoryMock.findOrphansOlderThan).toHaveBeenCalledWith(expectedCutoff);
      expect(cloudinaryServiceMock.deleteAsset).toHaveBeenCalledTimes(2);
      expect(repositoryMock.delete).toHaveBeenCalledTimes(2);
      expect(result).toBe(2);
    });

    it('일부 항목 삭제가 실패해도 다음 항목을 계속 처리해야 한다', async () => {
      repositoryMock.findOrphansOlderThan.mockResolvedValue([orphan1, orphan2]);
      cloudinaryServiceMock.deleteAsset
        .mockRejectedValueOnce(new Error('delete failed'))
        .mockResolvedValueOnce(undefined);
      repositoryMock.delete.mockResolvedValue(undefined);

      const result = await service.cleanupOrphanImages();

      expect(repositoryMock.delete).toHaveBeenCalledTimes(1);
      expect(repositoryMock.delete).toHaveBeenCalledWith(orphan2.id);
      expect(result).toBe(1);
    });
  });

  // 삭제
  describe('delete', () => {
    it('자신의 이미지를 Cloudinary와 DB에서 모두 삭제해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockImage);
      cloudinaryServiceMock.deleteAsset.mockResolvedValue(undefined);
      repositoryMock.delete.mockResolvedValue(mockImage);

      const result = await service.delete(imageId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(imageId);
      expect(cloudinaryServiceMock.deleteAsset).toHaveBeenCalledWith(mockImage.key);
      expect(repositoryMock.delete).toHaveBeenCalledWith(imageId);
      expect(result).toEqual(mockImage);
    });
  });

  // 연결 가능 여부 검증
  describe('assertAttachable', () => {
    it('미연결 이미지면 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockImage);

      const result = await service.assertAttachable(userId, imageId);

      expect(result).toEqual(mockImage);
    });

    it('현재 아이템에 이미 연결된 이미지면 반환해야 한다', async () => {
      const attachedImage = { ...mockImage, clothingItemId };
      repositoryMock.findById.mockResolvedValue(attachedImage);

      const result = await service.assertAttachable(userId, imageId, clothingItemId);

      expect(result).toEqual(attachedImage);
    });

    it('다른 아이템에 연결된 이미지면 ConflictException을 던져야 한다', async () => {
      const attachedImage = { ...mockImage, clothingItemId: otherClothingItemId };
      repositoryMock.findById.mockResolvedValue(attachedImage);

      await expect(service.assertAttachable(userId, imageId, clothingItemId)).rejects.toThrow(ConflictException);
    });
  });
});
