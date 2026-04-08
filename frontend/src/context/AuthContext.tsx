import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, SignupData, LoginData, ApiResponse, AuthResponse } from '../types';
import { AuthService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginData) => Promise<ApiResponse<AuthResponse>>;
  signup: (data: SignupData) => Promise<ApiResponse<AuthResponse>>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const storedUser = AuthService.getStoredUser();
      const storedToken = AuthService.getStoredToken();

      if (storedUser && storedToken) {
        // Verify token is still valid by fetching current user
        const response = await AuthService.getCurrentUser();
        if (response.success && response.data) {
          setUser(response.data.user);
        } else {
          // Token is invalid, clear storage
          await AuthService.logout();
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      await AuthService.logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: LoginData): Promise<ApiResponse<AuthResponse>> => {
    setIsLoading(true);
    try {
      const response = await AuthService.login(data);
      if (response.success && response.data) {
        setUser(response.data.user);
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (data: SignupData): Promise<ApiResponse<AuthResponse>> => {
    setIsLoading(true);
    try {
      const response = await AuthService.signup(data);
      if (response.success && response.data) {
        setUser(response.data.user);
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await AuthService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const response = await AuthService.getCurrentUser();
      if (response.success && response.data) {
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};