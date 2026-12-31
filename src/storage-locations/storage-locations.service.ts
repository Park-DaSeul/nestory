import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { StorageLocationsRepository } from './storage-locations.repository.js';
import type { CreateStorageLocationDto, UpdateStorageLocationDto } from './storage-locations.schema.js';
import type { CreateStorageLocationInput, UpdateStorageLocationInput } from './storage-locations.types.js';

@Injectable()
export class StorageLocationsService {
  constructor(private readonly storageLocationsRepository: StorageLocationsRepository) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.storageLocationsRepository.findAllByUserId(userId);
  }

  // 특정 조회
  async findById(id: string, userId: string) {
    const location = await this.storageLocationsRepository.findById(id);
    if (!location) {
      throw new NotFoundException('보관 위치를 찾을 수 없습니다.');
    }
    if (location.userId !== userId) {
      throw new ForbiddenException('해당 보관 위치에 대한 권한이 없습니다.');
    }

    return location;
  }

  // 생성
  async create(userId: string, dto: CreateStorageLocationDto) {
    const input: CreateStorageLocationInput = {
      ...dto,
      userId,
    };

    return await this.storageLocationsRepository.create(input);
  }

  // 수정
  async update(id: string, userId: string, dto: UpdateStorageLocationDto) {
    await this.findById(id, userId);

    const input: UpdateStorageLocationInput = dto.name !== undefined ? { name: dto.name } : {};

    return await this.storageLocationsRepository.update(id, input);
  }

  // 삭제
  async delete(id: string, userId: string) {
    await this.findById(id, userId);

    return await this.storageLocationsRepository.delete(id);
  }
}
