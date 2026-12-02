import { z } from 'zod';

// 생성
export const createArticleSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, '제목은 최소 1글자 이상이어야 합니다.')
      .max(100, '제목은 최대 100글자까지 가능합니다.'),
    content: z
      .string()
      .trim()
      .min(1, '내용은 최소 1글자 이상이어야 합니다.')
      .max(1000, '내용은 최대 1000글자까지 가능합니다.'),
  })
  .strict();

export type CreateArticleDto = z.infer<typeof createArticleSchema>;

// 수정
export const updateArticleSchema = createArticleSchema
  .partial()
  .strict()
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: '수정할 내용을 최소 한 개 이상 입력해야 합니다.',
  });

export type UpdateArticleDto = z.infer<typeof updateArticleSchema>;
