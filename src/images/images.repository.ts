import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateImageInput } from './images.types.js';

type TransactionClient = Parameters<Parameters<PrismaService['$transaction']>[0]>[0];
type DbClient = PrismaService | TransactionClient;

@Injectable()
export class ImagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.image.findUnique({
      where: { id },
    });
  }

  // 생성
  async create(input: CreateImageInput) {
    return await this.prisma.image.create({
      data: {
        userId: input.userId,
        fileUrl: input.fileUrl,
        key: input.key,
        clothingItemId: input.clothingItemId,
      },
    });
  }

  // 미연결(clothingItemId: null) 상태가 일정 기준 시간 이상 지난 고아 이미지 조회
  async findOrphansOlderThan(cutoffDate: Date) {
    return await this.prisma.image.findMany({
      where: {
        clothingItemId: null,
        createdAt: { lt: cutoffDate },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 의류 아이템에 이미지 선점 연결 (생성 시 allowCurrentItem=false, 수정 시 true)
  async claimForClothingItem(
    params: {
      imageId: string;
      userId: string;
      clothingItemId: string;
      allowCurrentItem?: boolean;
    },
    db: DbClient = this.prisma,
  ) {
    return await db.image.updateMany({
      where: {
        id: params.imageId,
        userId: params.userId,
        ...(params.allowCurrentItem
          ? { OR: [{ clothingItemId: null }, { clothingItemId: params.clothingItemId }] }
          : { clothingItemId: null }),
      },
      data: { clothingItemId: params.clothingItemId },
    });
  }

  // 의류 아이템에 연결된 모든 이미지 해제
  async detachAllFromClothingItem(clothingItemId: string, db: DbClient = this.prisma) {
    return await db.image.updateMany({
      where: { clothingItemId },
      data: { clothingItemId: null },
    });
  }

  // 의류 아이템에서 keepImageId를 제외한 나머지 이미지 해제
  async detachOthersFromClothingItem(
    params: { clothingItemId: string; keepImageId: string },
    db: DbClient = this.prisma,
  ) {
    return await db.image.updateMany({
      where: {
        clothingItemId: params.clothingItemId,
        id: { not: params.keepImageId },
      },
      data: { clothingItemId: null },
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.image.delete({
      where: { id },
    });
  }
}
