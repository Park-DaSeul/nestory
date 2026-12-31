import { StorageLocationsService } from './storage-locations.service.js';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageLocationsRepository } from './storage-locations.repository.js';
import { randomUUID } from 'node:crypto';

describe('StorageLocationsService 유닛 테스트', () => {
  let service: StorageLocationsService;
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
  const storageLocationId = randomUUID();
  const nonStorageLocationId = randomUUID();
  const createId = randomUUID();

  const mockStorageLocation = {
    id: storageLocationId,
    name: '기존 이름',
    createdAt: new Date('2026-12-05T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
    userId,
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

    service = new StorageLocationsService(repositoryMock as unknown as StorageLocationsRepository);
  });

  // 모든 조회
  describe('findAllByUserId', () => {
    it('자신의 보관 위치 목록을 반환해야 한다', async () => {
      repositoryMock.findAllByUserId.mockResolvedValue([mockStorageLocation]);

      const result = await service.findAllByUserId(userId);

      expect(repositoryMock.findAllByUserId).toHaveBeenCalledTimes(1);
      expect(repositoryMock.findAllByUserId).toHaveBeenCalledWith(userId);
      expect(result).toEqual([mockStorageLocation]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('자신의 존재하는 ID면 보관 위치를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockStorageLocation);

      const result = await service.findById(storageLocationId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(storageLocationId);
      expect(result).toEqual(mockStorageLocation);
    });

    it('보관 위치가 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(nonStorageLocationId, userId)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(nonStorageLocationId);
    });

    it('다른 사용자의 보관 위치면 ForbiddenException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockStorageLocation);

      await expect(service.findById(storageLocationId, otherUserId)).rejects.toThrow(ForbiddenException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(storageLocationId);
    });
  });

  // 생성
  describe('create', () => {
    it('생성 데이터를 전달해 보관 위치를 생성하고 결과를 반환해야 한다', async () => {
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
    it('수정 데이터를 전달해 보관 위치를 수정하고 결과를 반환해야 한다', async () => {
      const dto = { name: '수정 이름' };
      const updated = { ...mockStorageLocation, ...dto };
      repositoryMock.findById.mockResolvedValue(mockStorageLocation);
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(storageLocationId, userId, dto);
      const input = { ...dto };

      expect(repositoryMock.findById).toHaveBeenCalledWith(storageLocationId);
      expect(repositoryMock.update).toHaveBeenCalledWith(storageLocationId, input);
      expect(result).toEqual(updated);
    });

    it('name이 undefined면 빈 객체로 수정 요청을 해야 한다', async () => {
      const dto = {};
      repositoryMock.findById.mockResolvedValue(mockStorageLocation);
      repositoryMock.update.mockResolvedValue(mockStorageLocation);

      const result = await service.update(storageLocationId, userId, dto);

      expect(repositoryMock.findById).toHaveBeenCalledWith(storageLocationId);
      expect(repositoryMock.update).toHaveBeenCalledWith(storageLocationId, {});
      expect(result).toEqual(mockStorageLocation);
    });
  });

  // 삭제
  describe('delete', () => {
    it('자신의 보관 위치를 삭제하고 결과를 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockStorageLocation);
      repositoryMock.delete.mockResolvedValue(mockStorageLocation);

      const result = await service.delete(storageLocationId, userId);

      expect(repositoryMock.findById).toHaveBeenCalledWith(storageLocationId);
      expect(repositoryMock.delete).toHaveBeenCalledWith(storageLocationId);
      expect(result).toEqual(mockStorageLocation);
    });
  });
});
