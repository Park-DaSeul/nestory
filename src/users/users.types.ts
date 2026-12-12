// 생성
export interface CreateUserInput {
  email: string;
  password: string;
  nickname: string;
}

// 수정
export interface UpdateUserInput {
  password?: string;
  nickname?: string;
}
