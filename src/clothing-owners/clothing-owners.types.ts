// 생성
export interface CreateClothingOwnerInput {
  userId: string;
  name: string;
}

// 수정
export interface UpdateClothingOwnerInput {
  name?: string;
}
