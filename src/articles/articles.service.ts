import { Injectable, NotFoundException } from '@nestjs/common';
import { ArticlesRepository } from './articles.repository.js';
import type { CreateArticleDto, UpdateArticleDto } from './articles.schema.js';

@Injectable()
export class ArticlesService {
  constructor(private readonly articlesRepository: ArticlesRepository) {}

  // 모든 조회
  async findAll() {
    return await this.articlesRepository.findAll();
  }

  // 특정 조회
  async findById(id: number) {
    const article = await this.articlesRepository.findById(id);
    if (!article) {
      throw new NotFoundException(`ID가 ${id}인 게시글을 찾을 수 없습니다.`);
    }

    return article;
  }

  // 생성
  async create(dto: CreateArticleDto) {
    return await this.articlesRepository.create(dto);
  }

  // 수정
  async update(id: number, dto: UpdateArticleDto) {
    const updated = await this.articlesRepository.update(id, dto);
    return updated;
  }

  // 삭제
  async delete(id: number) {
    const deleted = await this.articlesRepository.delete(id);
    return deleted;
  }
}
