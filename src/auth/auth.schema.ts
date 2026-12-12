import { z } from 'zod';

// 로그인
export const loginSchema = z
  .object({
    email: z.email('올바른 이메일 형식이 아닙니다.').trim().toLowerCase(),
    password: z.string().min(1, '비밀번호를 입력해야 합니다.').max(100, '비밀번호는 최대 100자까지 가능합니다.'),
  })
  .strict();

export type LoginDto = z.infer<typeof loginSchema>;
