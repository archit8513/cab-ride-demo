export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

export interface Role {
  _id: string;
  roleId: number;
  roleName: string;
}

export interface LoginResponse {
  role: string;
  email: string;
}

export interface RegisterResponse {
  _id: string;
  email: string;
  password: string;
  role: string;
}
