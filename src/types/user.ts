
export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserPayload {
  id: number;
  name?: string;
  email?: string;
}
