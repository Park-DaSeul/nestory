import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import type { CreateUserDto, UpdateUserDto } from './users.schema.js';
import type { CreateUserInput, UpdateUserInput } from './users.types.js';
import { hashPassword } from '../auth/auth.util.js';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  // 모든 조회
  async findAll() {
    return await this.usersRepository.findAll();
  }

  // 특정 조회
  async findById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`사용자를 찾을 수 없습니다.`);
    }

    return user;
  }

  // 이메일 조회 (중복 체크)
  async findByEmail(email: string) {
    return await this.usersRepository.findByEmail(email);
  }

  // 생성
  async create(dto: CreateUserDto) {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('이미 사용 중인 이메일입니다.');
    }

    // 비밀 번호 해싱
    const hashedPassword = await hashPassword(dto.password);

    const input: CreateUserInput = {
      ...dto,
      password: hashedPassword,
    };

    return await this.usersRepository.create(input);
  }

  // 수정
  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);

    // 비밀 번호 해싱
    const hashedPassword = dto.password !== undefined ? await hashPassword(dto.password) : undefined;

    const input: UpdateUserInput = {
      ...(hashedPassword !== undefined ? { password: hashedPassword } : {}),
      ...(dto.nickname !== undefined ? { nickname: dto.nickname } : {}),
    };

    return await this.usersRepository.update(id, input);
  }

  // 삭제
  async delete(id: string) {
    await this.findById(id);

    return await this.usersRepository.delete(id);
  }
}
