#!/usr/bin/env ts-node

import pool from '../src/config/database';
import bcrypt from 'bcryptjs';

async function updateAdminPassword() {
  try {
    console.log('Updating admin password...');
    
    const newPassword = 'admin123';
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(newPassword, saltRounds);
    
    const query = `
      UPDATE users 
      SET password_hash = $1, updated_at = NOW()
      WHERE email = 'admin@barterbuddy.com'
      RETURNING id, email, username, role
    `;
    
    const result = await pool.query(query, [password_hash]);
    
    if (result.rows.length > 0) {
      console.log('Admin password updated successfully!');
      console.log('New admin credentials:');
      console.log('Email: admin@barterbuddy.com');
      console.log('Password: admin123');
      console.log('Username: admin');
      console.log('User ID:', result.rows[0].id);
    } else {
      console.log('Admin user not found!');
    }
    
  } catch (error: any) {
    console.error('Error updating admin password:', error);
  } finally {
    await pool.end();
  }
}

updateAdminPassword();