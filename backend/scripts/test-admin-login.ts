#!/usr/bin/env ts-node

import { UserModel } from '../src/models/User';
import bcrypt from 'bcryptjs';
import pool from '../src/config/database';

async function testAdminLogin() {
  try {
    console.log('Testing admin login...');
    
    // Find admin user by email
    const admin = await UserModel.findByEmail('admin@barterbuddy.com');
    
    if (!admin) {
      console.error('Admin user not found!');
      return;
    }
    
    console.log('Admin user found:', {
      id: admin.id,
      email: admin.email,
      username: admin.username,
      role: admin.role,
      is_active: admin.is_active
    });
    
    // Test password verification
    const testPassword = 'AdminPass123!';
    const isValidPassword = await UserModel.verifyPassword(testPassword, admin.password_hash);
    
    console.log('Password verification result:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('Testing direct bcrypt comparison...');
      const directCompare = await bcrypt.compare(testPassword, admin.password_hash);
      console.log('Direct bcrypt compare result:', directCompare);
      
      console.log('Password hash from DB:', admin.password_hash);
    }
    
  } catch (error: any) {
    console.error('Error testing admin login:', error);
  } finally {
    await pool.end();
  }
}

testAdminLogin();