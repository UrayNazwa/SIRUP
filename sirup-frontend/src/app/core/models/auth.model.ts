export interface User {
  id: number;
  email: string;
  name?: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
