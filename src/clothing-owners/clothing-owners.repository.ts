import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateClothingOwnerInput, UpdateClothingOwnerInput } from './clothing-owners.types.js';

@Injectable()
export class ClothingOwnersRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.prisma.clothingOwner.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.clothingOwner.findUnique({
      where: { id },
    });
  }

  // 생성
  async create(input: CreateClothingOwnerInput) {
    return await this.prisma.clothingOwner.create({
      data: {
        userId: input.userId,
        name: input.name,
      },
    });
  }

  // 수정
  async update(id: string, input: UpdateClothingOwnerInput) {
    return await this.prisma.clothingOwner.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
      },
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.clothingOwner.delete({
      where: { id },
    });
  }
}
