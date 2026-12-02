import { Injectable } from '@nestjs/common';
import type { CreateArticleDto, UpdateArticleDto } from './articles.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class ArticlesRepository {
  constructor(private readonly prisma: PrismaService) {}

  // 모든 조회
  async findAll() {
    return await this.prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // 특정 조회
  async findById(id: number) {
    return await this.prisma.article.findUnique({
      where: { id },
    });
  }

  // 생성
  async create(dto: CreateArticleDto) {
    return await this.prisma.article.create({
      data: {
        title: dto.title,
        content: dto.content,
      },
    });
  }

  // 수정
  async update(id: number, dto: UpdateArticleDto) {
    const data: Prisma.ArticleUpdateInput = {};

    if (dto.title !== undefined) {
      data.title = dto.title;
    }
    if (dto.content !== undefined) {
      data.content = dto.content;
    }

    return await this.prisma.article.update({
      where: { id },
      data,
    });
  }

  // 삭제
  async delete(id: number) {
    return await this.prisma.article.delete({
      where: { id },
    });
  }
}
