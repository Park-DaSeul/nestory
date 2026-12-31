// 생성
export interface CreateStorageLocationInput {
  userId: string;
  name: string;
}

// 수정
export interface UpdateStorageLocationInput {
  name?: string;
}
