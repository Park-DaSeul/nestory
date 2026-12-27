import { z } from 'zod';
import { Category, Season } from '../generated/prisma/enums.js';

const uuidSchema = z.uuid('올바른 UUID 형식이 아닙니다.');

// 생성
export const createClothingItemSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, '의류 이름은 최소 1글자 이상이어야 합니다.')
      .max(100, '의류 이름은 최대 100글자까지 가능합니다.'),
    category: z.enum(Category, {
      error: '올바른 의류 카테고리를 선택해 주세요.',
    }),
    subCategory: z.string().trim().min(1).max(50).nullable().optional(),
    color: z.string().trim().min(1).max(30).nullable().optional(),
    seasons: z
      .array(z.enum(Season))
      .min(1, '계절을 최소 한 개 이상 선택해 주세요.')
      .refine((items) => new Set(items).size === items.length, {
        message: '중복된 계절은 선택할 수 없습니다.',
      }),
    memo: z.string().trim().max(500).nullable().optional(),
    isAvailable: z.boolean().optional(),
    clothingOwnerId: uuidSchema.nullable().optional(),
    storageLocationId: uuidSchema.nullable().optional(),
    imageId: uuidSchema.nullable().optional(),
  })
  .strict();

export type CreateClothingItemDto = z.infer<typeof createClothingItemSchema>;

// 수정
export const updateClothingItemSchema = createClothingItemSchema
  .partial()
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: '수정할 항목을 최소 한 개 이상 입력해야 합니다.',
  });

export type UpdateClothingItemDto = z.infer<typeof updateClothingItemSchema>;
