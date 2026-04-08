import pool from '../config/database';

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
  expires_at?: Date;
  created_at: Date;
  updated_at: Date;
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
  expires_at?: Date;
}

export class TradePostModel {
  static async create(userId: number, data: CreateTradePostInput): Promise<TradePost> {
    const {
      title,
      description,
      category_id,
      trade_type,
      item_type,
      value_estimate,
      location,
      images = [],
      video_url,
      tags = [],
      expires_at
    } = data;

    const query = `
      INSERT INTO trade_posts 
      (user_id, title, description, category_id, trade_type, item_type, value_estimate, location, images, video_url, tags, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      userId,
      title,
      description,
      category_id,
      trade_type,
      item_type,
      value_estimate || null,
      location || null,
      images,
      video_url || null,
      tags,
      expires_at || null
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findById(id: number): Promise<TradePost | null> {
    const query = `
      SELECT 
        tp.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'rating', u.rating,
          'location', u.location,
          'profile_image_url', u.profile_image_url
        ) as user,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'icon', c.icon
        ) as category
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      JOIN categories c ON tp.category_id = c.id
      WHERE tp.id = $1 AND tp.is_active = true
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findAll(filters?: {
    trade_type?: 'offer' | 'request';
    item_type?: 'good' | 'service';
    category_id?: number;
    search?: string;
    location?: string;
    limit?: number;
    offset?: number;
  }): Promise<TradePost[]> {
    let query = `
      SELECT 
        tp.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'rating', u.rating,
          'location', u.location,
          'profile_image_url', u.profile_image_url
        ) as user,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'icon', c.icon
        ) as category
      FROM trade_posts tp
      JOIN users u ON tp.user_id = u.id
      JOIN categories c ON tp.category_id = c.id
      WHERE tp.is_active = true
    `;

    const values: any[] = [];
    let paramCount = 1;

    if (filters?.trade_type) {
      query += ` AND tp.trade_type = $${paramCount}`;
      values.push(filters.trade_type);
      paramCount++;
    }

    if (filters?.item_type) {
      query += ` AND tp.item_type = $${paramCount}`;
      values.push(filters.item_type);
      paramCount++;
    }

    if (filters?.category_id) {
      query += ` AND tp.category_id = $${paramCount}`;
      values.push(filters.category_id);
      paramCount++;
    }

    if (filters?.search) {
      query += ` AND (tp.title ILIKE $${paramCount} OR tp.description ILIKE $${paramCount} OR $${paramCount} = ANY(tp.tags))`;
      values.push(`%${filters.search}%`);
      paramCount++;
    }

    if (filters?.location) {
      query += ` AND (tp.location ILIKE $${paramCount} OR u.location ILIKE $${paramCount})`;
      values.push(`%${filters.location}%`);
      paramCount++;
    }

    query += ` ORDER BY tp.created_at DESC`;

    if (filters?.limit) {
      query += ` LIMIT $${paramCount}`;
      values.push(filters.limit);
      paramCount++;
    }

    if (filters?.offset) {
      query += ` OFFSET $${paramCount}`;
      values.push(filters.offset);
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findByUserId(userId: number): Promise<TradePost[]> {
    const query = `
      SELECT 
        tp.*,
        json_build_object(
          'id', c.id,
          'name', c.name,
          'icon', c.icon
        ) as category
      FROM trade_posts tp
      JOIN categories c ON tp.category_id = c.id
      WHERE tp.user_id = $1
      ORDER BY tp.created_at DESC
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async update(id: number, userId: number, data: Partial<CreateTradePostInput>): Promise<TradePost | null> {
    const updates = [];
    const values = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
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
      UPDATE trade_posts 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;

    values.push(id, userId);

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: number, userId: number): Promise<boolean> {
    const query = `
      UPDATE trade_posts 
      SET is_active = false, updated_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [id, userId]);
    return result.rows.length > 0;
  }

  static async getCategories(): Promise<{ id: number; name: string; description: string; icon: string }[]> {
    const query = 'SELECT * FROM categories ORDER BY name';
    const result = await pool.query(query);
    return result.rows;
  }
}