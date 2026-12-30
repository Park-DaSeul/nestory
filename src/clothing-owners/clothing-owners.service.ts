import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ClothingOwnersRepository } from './clothing-owners.repository.js';
import type { CreateClothingOwnerDto, UpdateClothingOwnerDto } from './clothing-owners.schema.js';
import type { CreateClothingOwnerInput, UpdateClothingOwnerInput } from './clothing-owners.types.js';

@Injectable()
export class ClothingOwnersService {
  constructor(private readonly clothingOwnersRepository: ClothingOwnersRepository) {}

  // 모든 조회
  async findAllByUserId(userId: string) {
    return await this.clothingOwnersRepository.findAllByUserId(userId);
  }

  // 특정 조회
  async findById(id: string, userId: string) {
    const owner = await this.clothingOwnersRepository.findById(id);
    if (!owner) {
      throw new NotFoundException('옷 주인을 찾을 수 없습니다.');
    }
    if (owner.userId !== userId) {
      throw new ForbiddenException('해당 옷 주인에 대한 권한이 없습니다.');
    }

    return owner;
  }

  // 생성
  async create(userId: string, dto: CreateClothingOwnerDto) {
    const input: CreateClothingOwnerInput = {
      ...dto,
      userId,
    };

    return await this.clothingOwnersRepository.create(input);
  }

  // 수정
  async update(id: string, userId: string, dto: UpdateClothingOwnerDto) {
    await this.findById(id, userId);

    const input: UpdateClothingOwnerInput = {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
    };

    return await this.clothingOwnersRepository.update(id, input);
  }

  // 삭제
  async delete(id: string, userId: string) {
    await this.findById(id, userId);

    return await this.clothingOwnersRepository.delete(id);
  }
}
