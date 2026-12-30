import { z } from 'zod';

// 생성
export const createClothingOwnerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, '옷 주인 이름은 최소 1글자 이상이어야 합니다.')
      .max(50, '옷 주인 이름은 최대 50글자까지 가능합니다.'),
  })
  .strict();

export type CreateClothingOwnerDto = z.infer<typeof createClothingOwnerSchema>;

// 수정
export const updateClothingOwnerSchema = createClothingOwnerSchema
  .partial()
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: '수정할 항목을 최소 한 개 이상 입력해야 합니다.',
  });

export type UpdateClothingOwnerDto = z.infer<typeof updateClothingOwnerSchema>;
