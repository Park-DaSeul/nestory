import { Body, Controller, Get, Param, ParseIntPipe, Post, Patch, Delete } from '@nestjs/common';
import { ArticlesService } from './articles.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  createArticleSchema,
  updateArticleSchema,
  type CreateArticleDto,
  type UpdateArticleDto,
} from './articles.schema.js';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  // 모든 조회
  @Get()
  async findAll() {
    return await this.articlesService.findAll();
  }

  // 특정 조회
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.articlesService.findById(id);
  }

  // 생성
  @Post()
  async create(@Body(new ZodValidationPipe(createArticleSchema)) body: CreateArticleDto) {
    return await this.articlesService.create(body);
  }

  // 수정
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(updateArticleSchema)) body: UpdateArticleDto,
  ) {
    return await this.articlesService.update(id, body);
  }

  // 삭제
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.articlesService.delete(id);
  }
}
