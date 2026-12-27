import type { Category, Season } from '../generated/prisma/enums.js';

// 생성
export interface CreateClothingItemInput {
  userId: string;
  name: string;
  category: Category;
  subCategory?: string | null;
  color?: string | null;
  seasons: Season[];
  memo?: string | null;
  isAvailable?: boolean;
  clothingOwnerId?: string | null;
  storageLocationId?: string | null;
  imageId?: string | null;
}

// 수정
export interface UpdateClothingItemInput {
  name?: string;
  category?: Category;
  subCategory?: string | null;
  color?: string | null;
  seasons?: Season[];
  memo?: string | null;
  isAvailable?: boolean;
  clothingOwnerId?: string | null;
  storageLocationId?: string | null;
  imageId?: string | null;
}
