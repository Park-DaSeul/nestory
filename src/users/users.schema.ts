import { z } from 'zod';

// 생성
export const createUserSchema = z
  .object({
    email: z.email('올바른 이메일 형식이 아닙니다.').trim().toLowerCase(),
    password: z
      .string()
      .min(8, '비밀번호는 최소 8자 이상이어야 합니다.')
      .max(100, '비밀번호는 최대 100자까지 가능합니다.'),
    nickname: z
      .string()
      .trim()
      .min(2, '닉네임은 최소 2자 이상이어야 합니다.')
      .max(30, '닉네임은 최대 30자까지 가능합니다.'),
  })
  .strict();

export type CreateUserDto = z.infer<typeof createUserSchema>;

// 수정
export const updateUserSchema = createUserSchema
  .omit({ email: true })
  .partial()
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: '수정할 항목을 최소 한 개 이상 입력해야 합니다.',
  });

export type UpdateUserDto = z.infer<typeof updateUserSchema>;
