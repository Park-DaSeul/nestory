import { z } from 'zod';

const IMAGE_URL_EXTENSION_RE = /\.(jpe?g|png|webp)$/i;
const SAFE_KEY_RE = /^[a-zA-Z0-9/_-]+$/;

export const createImageSchema = z
  .object({
    fileUrl: z.url().refine(
      (value) => {
        let parsed: URL;
        try {
          parsed = new URL(value);
        } catch {
          return false;
        }

        const cloudName = process.env['CLOUDINARY_CLOUD_NAME']?.trim();
        const expectedPrefix = cloudName ? `/${cloudName}/image/upload/` : '/image/upload/';

        return (
          parsed.protocol === 'https:' &&
          parsed.hostname === 'res.cloudinary.com' &&
          (cloudName ? parsed.pathname.startsWith(expectedPrefix) : parsed.pathname.includes(expectedPrefix)) &&
          IMAGE_URL_EXTENSION_RE.test(parsed.pathname)
        );
      },
      { message: '허용된 Cloudinary 이미지 URL만 등록할 수 있습니다.' },
    ),
    key: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine(
        (value) => {
          const folder = (process.env['CLOUDINARY_FOLDER'] ?? 'nestory').trim();
          return (
            !value.includes('..') &&
            !value.startsWith('/') &&
            SAFE_KEY_RE.test(value) &&
            (!folder || value.startsWith(`${folder}/`))
          );
        },
        { message: '유효하지 않은 이미지 key입니다.' },
      ),
  })
  .strict();

export type CreateImageDto = z.infer<typeof createImageSchema>;

// 생성
// export const createImageSchema = z
//   .object({
//     fileUrl: z.url(),
//     key: z.string().trim().min(1).max(500),
//   })
//   .strict();
