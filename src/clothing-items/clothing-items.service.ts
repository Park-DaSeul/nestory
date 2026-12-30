import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ClothingItemsRepository } from './clothing-items.repository.js';
import type { CreateClothingItemDto, UpdateClothingItemDto } from './clothing-items.schema.js';
import type { CreateClothingItemInput, UpdateClothingItemInput } from './clothing-items.types.js';
import { ImagesService } from '../images/images.service.js';

@Injectable()
export class ClothingItemsService {
  constructor(
    private readonly clothingItemsRepository: ClothingItemsRepository,
    private readonly imagesService: ImagesService,
  ) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.clothingItemsRepository.findAllByUserId(userId);
  }

  // 특정 조회
  async findById(id: string, userId: string) {
    const item = await this.clothingItemsRepository.findById(id);
    if (!item) {
      throw new NotFoundException(`의류 아이템을 찾을 수 없습니다.`);
    }
    if (item.userId !== userId) {
      throw new ForbiddenException('해당 의류 아이템에 대한 권한이 없습니다.');
    }

    return item;
  }

  // 생성
  async create(userId: string, dto: CreateClothingItemDto) {
    if (dto.imageId) {
      await this.imagesService.assertAttachable(userId, dto.imageId);
    }

    const input: CreateClothingItemInput = {
      ...dto,
      userId,
    };

    return await this.clothingItemsRepository.create(input);
  }

  // 수정
  async update(id: string, userId: string, dto: UpdateClothingItemDto) {
    await this.findById(id, userId);

    if (dto.imageId) {
      await this.imagesService.assertAttachable(userId, dto.imageId, id);
    }

    const input: UpdateClothingItemInput = {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.subCategory !== undefined ? { subCategory: dto.subCategory } : {}),
      ...(dto.color !== undefined ? { color: dto.color } : {}),
      ...(dto.seasons !== undefined ? { seasons: dto.seasons } : {}),
      ...(dto.memo !== undefined ? { memo: dto.memo } : {}),
      ...(dto.isAvailable !== undefined ? { isAvailable: dto.isAvailable } : {}),
      ...(dto.clothingOwnerId !== undefined ? { clothingOwnerId: dto.clothingOwnerId } : {}),
      ...(dto.storageLocationId !== undefined ? { storageLocationId: dto.storageLocationId } : {}),
      ...(dto.imageId !== undefined ? { imageId: dto.imageId } : {}),
    };

    return await this.clothingItemsRepository.update(id, input);
  }

  // 삭제
  async delete(id: string, userId: string) {
    await this.findById(id, userId);

    return await this.clothingItemsRepository.delete(id);
  }
}
