import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateClothingItemInput, UpdateClothingItemInput } from './clothing-items.types.js';
import { ImagesRepository } from '../images/images.repository.js';

@Injectable()
export class ClothingItemsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly imagesRepository: ImagesRepository,
  ) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.prisma.clothingItem.findMany({
      where: { userId },
      include: {
        images: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.clothingItem.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  // 생성
  async create(input: CreateClothingItemInput) {
    return await this.prisma.$transaction(async (tx) => {
      const item = await tx.clothingItem.create({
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

      // 이미지 레포지토리
      if (input.imageId) {
        const claimed = await this.imagesRepository.claimForClothingItem(
          {
            imageId: input.imageId,
            userId: input.userId,
            clothingItemId: item.id,
          },
          tx,
        );

        if (claimed.count === 0) {
          throw new ConflictException('이미 다른 리소스에 연결된 이미지입니다.');
        }
      }

      return await tx.clothingItem.findUniqueOrThrow({
        where: { id: item.id },
        include: {
          images: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    });
  }
  // 수정
  async update(id: string, input: UpdateClothingItemInput) {
    return await this.prisma.$transaction(async (tx) => {
      const item = await tx.clothingItem.update({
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

      if (input.imageId === null) {
        await this.imagesRepository.detachAllFromClothingItem(id, tx);
      } else if (input.imageId !== undefined) {
        const claimed = await this.imagesRepository.claimForClothingItem(
          {
            imageId: input.imageId,
            userId: item.userId,
            clothingItemId: id,
            allowCurrentItem: true,
          },
          tx,
        );

        if (claimed.count === 0) {
          throw new ConflictException('이미 다른 리소스에 연결된 이미지입니다.');
        }

        await this.imagesRepository.detachOthersFromClothingItem(
          {
            clothingItemId: id,
            keepImageId: input.imageId,
          },
          tx,
        );
      }

      return await tx.clothingItem.findUniqueOrThrow({
        where: { id },
        include: {
          images: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.clothingItem.delete({
      where: { id },
    });
  }
}
