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
  created_at: string;
  updated_at: string;
}

export interface SignupData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  username: string;
  bio?: string;
  location?: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface TradePost {
  id: number;
  user_id: number;
  title: string;
  description: string;
  category_id: number;
  trade_type: 'offer' | 'request';
  item_type: 'good' | 'service';
  value_estimate?: number;
  location?: string;
  images?: string[];
  video_url?: string;
  tags?: string[];
  is_active: boolean;
  is_featured: boolean;
  expires_at?: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    rating: number;
    location?: string;
    profile_image_url?: string;
  };
  category?: {
    id: number;
    name: string;
    icon: string;
  };
}

export interface CreateTradePostInput {
  title: string;
  description: string;
  category_id: number;
  trade_type: 'offer' | 'request';
  item_type: 'good' | 'service';
  value_estimate?: number;
  location?: string;
  images?: string[];
  video_url?: string;
  tags?: string[];
  expires_at?: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
}