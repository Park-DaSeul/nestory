import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateStorageLocationInput, UpdateStorageLocationInput } from './storage-locations.types.js';

@Injectable()
export class StorageLocationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.prisma.storageLocation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.storageLocation.findUnique({
      where: { id },
    });
  }

  // 생성
  async create(input: CreateStorageLocationInput) {
    return await this.prisma.storageLocation.create({
      data: {
        userId: input.userId,
        name: input.name,
      },
    });
  }

  // 수정
  async update(id: string, input: UpdateStorageLocationInput) {
    return await this.prisma.storageLocation.update({
      where: { id },
      data: input.name !== undefined ? { name: input.name } : {},
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.storageLocation.delete({
      where: { id },
    });
  }
}
