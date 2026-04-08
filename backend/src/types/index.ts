export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  bio?: string;
  location?: string;
  phone?: string;
  profile_image_url?: string;
  rating: number;
  total_ratings: number;
  is_verified: boolean;
  is_active: boolean;
  role: 'user' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserInput {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  username: string;
  bio?: string;
  location?: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password_hash'>;
  token: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}