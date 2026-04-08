import { CreateUserInput, LoginInput } from '../types';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { valid: boolean; message: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/(?=.*\d)/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true, message: 'Password is valid' };
};

export const validateUsername = (username: string): { valid: boolean; message: string } => {
  if (username.length < 3) {
    return { valid: false, message: 'Username must be at least 3 characters long' };
  }
  if (username.length > 50) {
    return { valid: false, message: 'Username must be less than 50 characters' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { valid: false, message: 'Username can only contain letters, numbers, and underscores' };
  }
  return { valid: true, message: 'Username is valid' };
};

export const validateSignupInput = (input: CreateUserInput): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!input.email || !validateEmail(input.email)) {
    errors.push('Valid email is required');
  }

  const passwordValidation = validatePassword(input.password);
  if (!passwordValidation.valid) {
    errors.push(passwordValidation.message);
  }

  if (!input.first_name || input.first_name.trim().length === 0) {
    errors.push('First name is required');
  }

  if (!input.last_name || input.last_name.trim().length === 0) {
    errors.push('Last name is required');
  }

  const usernameValidation = validateUsername(input.username);
  if (!usernameValidation.valid) {
    errors.push(usernameValidation.message);
  }

  return { valid: errors.length === 0, errors };
};

export const validateLoginInput = (input: LoginInput): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!input.email || !validateEmail(input.email)) {
    errors.push('Valid email is required');
  }

  if (!input.password || input.password.length === 0) {
    errors.push('Password is required');
  }

  return { valid: errors.length === 0, errors };
};