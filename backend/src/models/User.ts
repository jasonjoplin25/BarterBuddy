import pool from '../config/database';
import bcrypt from 'bcryptjs';
import { User, CreateUserInput } from '../types';

export class UserModel {
  static async createAdmin(userData: CreateUserInput): Promise<User> {
    const { email, password, first_name, last_name, username, bio, location, phone } = userData;
    
    // Hash the password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, username, bio, location, phone, role)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'admin')
      RETURNING id, email, first_name, last_name, username, bio, location, phone, 
                profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
    `;
    
    const values = [email, password_hash, first_name, last_name, username, bio || null, location || null, phone || null];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      if (error.code === '23505') { // Unique constraint violation
        if (error.constraint === 'users_email_key') {
          throw new Error('Email already exists');
        } else if (error.constraint === 'users_username_key') {
          throw new Error('Username already exists');
        }
      }
      throw error;
    }
  }

  static async create(userData: CreateUserInput): Promise<User> {
    const { email, password, first_name, last_name, username, bio, location, phone } = userData;
    
    // Hash the password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, username, bio, location, phone)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, email, first_name, last_name, username, bio, location, phone, 
                profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
    `;
    
    const values = [email, password_hash, first_name, last_name, username, bio || null, location || null, phone || null];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error: any) {
      if (error.code === '23505') { // Unique constraint violation
        if (error.constraint === 'users_email_key') {
          throw new Error('Email already exists');
        } else if (error.constraint === 'users_username_key') {
          throw new Error('Username already exists');
        }
      }
      throw error;
    }
  }

  static async findByEmail(email: string): Promise<User & { password_hash: string } | null> {
    const query = `
      SELECT id, email, password_hash, first_name, last_name, username, bio, location, phone,
             profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
      FROM users 
      WHERE email = $1 AND is_active = true
    `;
    
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  }

  static async findById(id: number): Promise<User | null> {
    const query = `
      SELECT id, email, first_name, last_name, username, bio, location, phone,
             profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
      FROM users 
      WHERE id = $1 AND is_active = true
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const query = `
      SELECT id, email, first_name, last_name, username, bio, location, phone,
             profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
      FROM users 
      WHERE username = $1 AND is_active = true
    `;
    
    const result = await pool.query(query, [username]);
    return result.rows[0] || null;
  }

  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateLastLogin(userId: number): Promise<void> {
    const query = 'UPDATE users SET updated_at = NOW() WHERE id = $1';
    await pool.query(query, [userId]);
  }

  static async updateProfile(userId: number, updateData: {
    first_name?: string;
    last_name?: string;
    username?: string;
    bio?: string;
    location?: string;
    phone?: string;
  }): Promise<User | null> {
    const updates = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    updates.push(`updated_at = NOW()`);

    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, username, bio, location, phone,
                profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
    `;

    values.push(userId);

    try {
      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error: any) {
      if (error.code === '23505' && error.constraint === 'users_username_key') {
        throw new Error('Username already exists');
      }
      throw error;
    }
  }

  static async getUserSettings(userId: number) {
    const query = `
      SELECT 
        notification_settings,
        privacy_settings
      FROM user_settings 
      WHERE user_id = $1
    `;

    try {
      const result = await pool.query(query, [userId]);
      
      if (result.rows.length === 0) {
        // Create default settings if none exist
        const defaultSettings = {
          notifications: {
            email_messages: true,
            email_trades: true,
            push_notifications: false,
            weekly_recommendations: true
          },
          privacy: {
            public_profile: true,
            show_location: true,
            allow_messages: true,
            show_online_status: false
          }
        };
        
        await this.createDefaultSettings(userId, defaultSettings);
        return defaultSettings;
      }

      return {
        notifications: result.rows[0].notification_settings || {
          email_messages: true,
          email_trades: true,
          push_notifications: false,
          weekly_recommendations: true
        },
        privacy: result.rows[0].privacy_settings || {
          public_profile: true,
          show_location: true,
          allow_messages: true,
          show_online_status: false
        }
      };
    } catch (error: any) {
      console.error('Error fetching user settings:', error);
      throw error;
    }
  }

  static async updateUserSettings(userId: number, settingsData: any) {
    const query = `
      INSERT INTO user_settings (user_id, notification_settings, privacy_settings, updated_at)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (user_id) 
      DO UPDATE SET
        notification_settings = CASE 
          WHEN $2 IS NOT NULL THEN $2 
          ELSE user_settings.notification_settings 
        END,
        privacy_settings = CASE 
          WHEN $3 IS NOT NULL THEN $3 
          ELSE user_settings.privacy_settings 
        END,
        updated_at = NOW()
      RETURNING notification_settings, privacy_settings
    `;

    try {
      const result = await pool.query(query, [
        userId,
        settingsData.notifications ? JSON.stringify(settingsData.notifications) : null,
        settingsData.privacy ? JSON.stringify(settingsData.privacy) : null
      ]);

      return {
        notifications: result.rows[0].notification_settings,
        privacy: result.rows[0].privacy_settings
      };
    } catch (error: any) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  }

  static async updateProfilePicture(userId: number, profilePictureUrl: string): Promise<User | null> {
    const query = `
      UPDATE users 
      SET profile_image_url = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, email, first_name, last_name, username, bio, location, phone,
                profile_image_url, rating, total_ratings, is_verified, is_active, role, created_at, updated_at
    `;

    try {
      const result = await pool.query(query, [profilePictureUrl, userId]);
      return result.rows[0] || null;
    } catch (error: any) {
      console.error('Error updating profile picture:', error);
      throw error;
    }
  }

  private static async createDefaultSettings(userId: number, defaultSettings: any) {
    const query = `
      INSERT INTO user_settings (user_id, notification_settings, privacy_settings, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
    `;

    try {
      await pool.query(query, [
        userId,
        JSON.stringify(defaultSettings.notifications),
        JSON.stringify(defaultSettings.privacy)
      ]);
    } catch (error: any) {
      console.error('Error creating default settings:', error);
      throw error;
    }
  }
}