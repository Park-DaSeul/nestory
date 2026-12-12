import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateClothingItemInput, UpdateClothingItemInput } from './clothing-items.types.js';

@Injectable()
export class ClothingItemsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.prisma.clothingItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.clothingItem.findUnique({
      where: { id },
    });
  }

  // 생성
  async create(input: CreateClothingItemInput) {
    return await this.prisma.clothingItem.create({
      data: {
        userId: input.userId,
        name: input.name,
        category: input.category,
        seasons: input.seasons,
        ...(input.subCategory !== undefined ? { subCategory: input.subCategory } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
        ...(input.memo !== undefined ? { memo: input.memo } : {}),
        ...(input.isAvailable !== undefined ? { isAvailable: input.isAvailable } : {}),
        ...(input.clothingOwnerId !== undefined ? { clothingOwnerId: input.clothingOwnerId } : {}),
        ...(input.storageLocationId !== undefined ? { storageLocationId: input.storageLocationId } : {}),
      },
    });
  }

  // 수정
  async update(id: string, input: UpdateClothingItemInput) {
    return await this.prisma.clothingItem.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.subCategory !== undefined ? { subCategory: input.subCategory } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
        ...(input.seasons !== undefined ? { seasons: input.seasons } : {}),
        ...(input.memo !== undefined ? { memo: input.memo } : {}),
        ...(input.isAvailable !== undefined ? { isAvailable: input.isAvailable } : {}),
        ...(input.clothingOwnerId !== undefined ? { clothingOwnerId: input.clothingOwnerId } : {}),
        ...(input.storageLocationId !== undefined ? { storageLocationId: input.storageLocationId } : {}),
      },
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.clothingItem.delete({
      where: { id },
    });
  }
}
