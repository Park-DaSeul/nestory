import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateUserInput, UpdateUserInput } from './users.types.js';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 조회
  async findAll() {
    return await this.prisma.user.findMany({
      omit: { password: true },
    });
  }

  // 특정 조회
  async findById(id: string) {
    return await this.prisma.user.findUnique({
      where: { id },
      omit: { password: true },
    });
  }

  // 이메일 조회
  async findByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
    });
  }

  // 생성
  async create(input: CreateUserInput) {
    return await this.prisma.user.create({
      data: {
        email: input.email,
        password: input.password,
        nickname: input.nickname,
      },
      omit: { password: true },
    });
  }

  // 수정
  async update(id: string, input: UpdateUserInput) {
    return await this.prisma.user.update({
      where: { id },
      data: {
        ...(input.password !== undefined ? { password: input.password } : {}),
        ...(input.nickname !== undefined ? { nickname: input.nickname } : {}),
      },
      omit: { password: true },
    });
  }

  // 삭제
  async delete(id: string) {
    return await this.prisma.user.delete({
      where: { id },
      omit: { password: true },
    });
  }
}
