// import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesService } from './articles.service.js';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticlesRepository } from './articles.repository.js';

describe('ArticlesService 유닛 테스트', () => {
  let service: ArticlesService;
  let repositoryMock: {
    findAll: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  const mockArticle = {
    id: 1,
    title: '첫 번째 글',
    content: '본문 내용입니다.',
  };

  beforeEach(() => {
    repositoryMock = {
      findAll: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    service = new ArticlesService(repositoryMock as unknown as ArticlesRepository);
  });

  // 모든 조회
  describe('findAll', () => {
    it('모든 게시글 목록을 반환해야 한다', async () => {
      repositoryMock.findAll.mockResolvedValue([mockArticle]);

      const result = await service.findAll();

      expect(repositoryMock.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockArticle]);
    });
  });

  // 특정 조회
  describe('findById', () => {
    it('존재하는 ID면 게시글을 반환해야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(mockArticle);

      const result = await service.findById(1);

      expect(repositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockArticle);
    });

    it('게시글이 없으면 NotFoundException을 던져야 한다', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
      expect(repositoryMock.findById).toHaveBeenCalledWith(999);
    });
  });

  // 생성
  describe('create', () => {
    it('DTO를 전달해 게시글을 생성하고 결과를 반환해야 한다', async () => {
      const dto = { title: '새 글', content: '새 내용' };
      const created = { id: 2, ...dto };
      repositoryMock.create.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(repositoryMock.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  // 수정
  describe('update', () => {
    it('ID와 수정 DTO를 전달해 수정된 게시글을 반환해야 한다', async () => {
      const dto = { title: '수정된 제목' };
      const updated = { ...mockArticle, ...dto };
      repositoryMock.update.mockResolvedValue(updated);

      const result = await service.update(1, dto);

      expect(repositoryMock.update).toHaveBeenCalledWith(1, dto);
      expect(result).toEqual(updated);
    });
  });

  // 삭제
  describe('delete', () => {
    it('ID를 전달해 삭제된 게시글을 반환해야 한다', async () => {
      repositoryMock.delete.mockResolvedValue(mockArticle);

      const result = await service.delete(1);

      expect(repositoryMock.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockArticle);
    });
  });
});
