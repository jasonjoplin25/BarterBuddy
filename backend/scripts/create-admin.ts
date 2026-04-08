#!/usr/bin/env ts-node

import { UserModel } from '../src/models/User';
import pool from '../src/config/database';

async function createAdmin() {
  try {
    const adminData = {
      email: 'admin@barterbuddy.com',
      password: 'AdminPass123!',
      first_name: 'Admin',
      last_name: 'User',
      username: 'admin',
      bio: 'BarterBuddy Administrator',
      location: 'System',
      phone: undefined
    };

    console.log('Creating admin user...');
    
    const admin = await UserModel.createAdmin(adminData);
    
    console.log('Admin user created successfully!');
    console.log('Admin credentials:');
    console.log(`Email: ${adminData.email}`);
    console.log(`Password: ${adminData.password}`);
    console.log(`Username: ${adminData.username}`);
    console.log(`User ID: ${admin.id}`);
    
  } catch (error: any) {
    if (error.message.includes('already exists')) {
      console.log('Admin user already exists. Skipping creation.');
      
      // Try to find the existing admin
      const existingAdmin = await UserModel.findByEmail('admin@barterbuddy.com');
      if (existingAdmin) {
        console.log('Existing admin credentials:');
        console.log('Email: admin@barterbuddy.com');
        console.log('Password: AdminPass123!');
        console.log('Username: admin');
        console.log(`User ID: ${existingAdmin.id}`);
      }
    } else {
      console.error('Error creating admin user:', error);
    }
  } finally {
    await pool.end();
  }
}

createAdmin();