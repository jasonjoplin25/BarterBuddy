import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { generateToken } from '../utils/jwt';
import { validateSignupInput, validateLoginInput } from '../utils/validation';
import { CreateUserInput, LoginInput, ApiResponse, AuthResponse } from '../types';

export class AuthController {
  static async signup(req: Request, res: Response): Promise<void> {
    try {
      const userData: CreateUserInput = req.body;
      
      // Validate input
      const validation = validateSignupInput(userData);
      if (!validation.valid) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: validation.errors.join(', ')
        } as ApiResponse);
        return;
      }

      // Create user
      const user = await UserModel.create(userData);
      
      // Generate token
      const token = generateToken(user);
      
      // Update last login
      await UserModel.updateLastLogin(user.id);
      
      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: {
          user,
          token
        }
      } as ApiResponse<AuthResponse>);
      
    } catch (error: any) {
      console.error('Signup error:', error);
      
      if (error.message === 'Email already exists' || error.message === 'Username already exists') {
        res.status(409).json({
          success: false,
          message: error.message,
          error: error.message
        } as ApiResponse);
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to create account',
          error: 'Internal server error'
        } as ApiResponse);
      }
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const loginData: LoginInput = req.body;
      
      // Validate input
      const validation = validateLoginInput(loginData);
      if (!validation.valid) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: validation.errors.join(', ')
        } as ApiResponse);
        return;
      }

      // Find user by email
      const userWithPassword = await UserModel.findByEmail(loginData.email);
      if (!userWithPassword) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
          error: 'Authentication failed'
        } as ApiResponse);
        return;
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(loginData.password, userWithPassword.password_hash);
      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
          error: 'Authentication failed'
        } as ApiResponse);
        return;
      }

      // Remove password hash from user object
      const { password_hash, ...user } = userWithPassword;
      
      // Generate token
      const token = generateToken(user);
      
      // Update last login
      await UserModel.updateLastLogin(user.id);
      
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user,
          token
        }
      } as ApiResponse<AuthResponse>);
      
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async me(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      
      res.status(200).json({
        success: true,
        message: 'User data retrieved successfully',
        data: { user }
      } as ApiResponse<{ user: any }>);
      
    } catch (error: any) {
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user data',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    // For JWT, logout is handled client-side by removing the token
    // Here we could implement token blacklisting if needed
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    } as ApiResponse);
  }
}