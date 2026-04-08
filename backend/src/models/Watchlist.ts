import pool from '../config/database';

export interface WatchlistItem {
  id: number;
  user_id: number;
  trade_post_id: number;
  created_at: Date;
  trade_post?: {
    id: number;
    title: string;
    description: string;
    category_id: number;
    trade_type: 'offer' | 'request';
    item_type: 'good' | 'service';
    value_estimate?: number;
    location?: string;
    images?: string[];
    video_url?: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
    user: {
      id: number;
      username: string;
      first_name: string;
      last_name: string;
      rating: number;
      is_verified: boolean;
      profile_image_url?: string;
    };
    category: {
      id: number;
      name: string;
      icon: string;
    };
  };
}

export class WatchlistModel {
  static async addToWatchlist(userId: number, tradePostId: number): Promise<WatchlistItem> {
    // Check if user is verified (premium feature)
    const userQuery = 'SELECT is_verified FROM users WHERE id = $1';
    const userResult = await pool.query(userQuery, [userId]);
    
    if (!userResult.rows[0]?.is_verified) {
      throw new Error('Watchlist is a premium feature. Please verify your account to access it.');
    }

    // Check if trade post exists and is active
    const tradeQuery = 'SELECT id FROM trade_posts WHERE id = $1 AND is_active = true';
    const tradeResult = await pool.query(tradeQuery, [tradePostId]);
    
    if (tradeResult.rows.length === 0) {
      throw new Error('Trade post not found or inactive');
    }

    // Check if already in watchlist
    const existingQuery = 'SELECT id FROM user_watchlists WHERE user_id = $1 AND trade_post_id = $2';
    const existingResult = await pool.query(existingQuery, [userId, tradePostId]);
    
    if (existingResult.rows.length > 0) {
      throw new Error('Trade post is already in your watchlist');
    }

    const query = `
      INSERT INTO user_watchlists (user_id, trade_post_id)
      VALUES ($1, $2)
      RETURNING *
    `;

    const result = await pool.query(query, [userId, tradePostId]);
    return result.rows[0];
  }

  static async removeFromWatchlist(userId: number, tradePostId: number): Promise<boolean> {
    const query = `
      DELETE FROM user_watchlists 
      WHERE user_id = $1 AND trade_post_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [userId, tradePostId]);
    return result.rows.length > 0;
  }

  static async getUserWatchlist(userId: number, options?: {
    limit?: number;
    offset?: number;
    sortBy?: 'created_at' | 'title' | 'value_estimate';
    sortOrder?: 'asc' | 'desc';
    category?: number;
    tradeType?: 'offer' | 'request';
  }): Promise<WatchlistItem[]> {
    const limit = options?.limit || 20;
    const offset = options?.offset || 0;
    const sortBy = options?.sortBy || 'created_at';
    const sortOrder = options?.sortOrder || 'desc';

    let query = `
      SELECT 
        uw.*,
        json_build_object(
          'id', tp.id,
          'title', tp.title,
          'description', tp.description,
          'category_id', tp.category_id,
          'trade_type', tp.trade_type,
          'item_type', tp.item_type,
          'value_estimate', tp.value_estimate,
          'location', tp.location,
          'images', tp.images,
          'video_url', tp.video_url,
          'is_active', tp.is_active,
          'created_at', tp.created_at,
          'updated_at', tp.updated_at,
          'user', json_build_object(
            'id', u.id,
            'username', u.username,
            'first_name', u.first_name,
            'last_name', u.last_name,
            'rating', u.rating,
            'is_verified', u.is_verified,
            'profile_image_url', u.profile_image_url
          ),
          'category', json_build_object(
            'id', c.id,
            'name', c.name,
            'icon', c.icon
          )
        ) as trade_post
      FROM user_watchlists uw
      JOIN trade_posts tp ON uw.trade_post_id = tp.id
      JOIN users u ON tp.user_id = u.id
      JOIN categories c ON tp.category_id = c.id
      WHERE uw.user_id = $1 AND tp.is_active = true
    `;

    const values: any[] = [userId];
    let paramCount = 2;

    // Add filters
    if (options?.category) {
      query += ` AND tp.category_id = $${paramCount}`;
      values.push(options.category);
      paramCount++;
    }

    if (options?.tradeType) {
      query += ` AND tp.trade_type = $${paramCount}`;
      values.push(options.tradeType);
      paramCount++;
    }

    // Add sorting
    const sortColumn = sortBy === 'created_at' ? 'uw.created_at' : 
                      sortBy === 'title' ? 'tp.title' :
                      sortBy === 'value_estimate' ? 'tp.value_estimate' : 'uw.created_at';
    
    query += ` ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}`;

    // Add pagination
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(limit, offset);

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async isInWatchlist(userId: number, tradePostId: number): Promise<boolean> {
    const query = `
      SELECT id FROM user_watchlists 
      WHERE user_id = $1 AND trade_post_id = $2
    `;

    const result = await pool.query(query, [userId, tradePostId]);
    return result.rows.length > 0;
  }

  static async getWatchlistStats(userId: number): Promise<{
    total: number;
    by_category: { category_name: string; count: number; category_icon: string }[];
    by_trade_type: { trade_type: string; count: number }[];
  }> {
    // Get total count
    const totalQuery = 'SELECT COUNT(*) as total FROM user_watchlists WHERE user_id = $1';
    const totalResult = await pool.query(totalQuery, [userId]);
    const total = parseInt(totalResult.rows[0].total);

    // Get count by category
    const categoryQuery = `
      SELECT c.name as category_name, c.icon as category_icon, COUNT(*) as count
      FROM user_watchlists uw
      JOIN trade_posts tp ON uw.trade_post_id = tp.id
      JOIN categories c ON tp.category_id = c.id
      WHERE uw.user_id = $1 AND tp.is_active = true
      GROUP BY c.id, c.name, c.icon
      ORDER BY count DESC
    `;
    const categoryResult = await pool.query(categoryQuery, [userId]);

    // Get count by trade type
    const tradeTypeQuery = `
      SELECT tp.trade_type, COUNT(*) as count
      FROM user_watchlists uw
      JOIN trade_posts tp ON uw.trade_post_id = tp.id
      WHERE uw.user_id = $1 AND tp.is_active = true
      GROUP BY tp.trade_type
      ORDER BY count DESC
    `;
    const tradeTypeResult = await pool.query(tradeTypeQuery, [userId]);

    return {
      total,
      by_category: categoryResult.rows,
      by_trade_type: tradeTypeResult.rows
    };
  }

  static async getWatchlistUpdates(userId: number, since?: Date): Promise<{
    trade_post_id: number;
    update_type: 'price_change' | 'status_change' | 'new_images' | 'description_update';
    old_value?: any;
    new_value?: any;
    updated_at: Date;
    trade_post: any;
  }[]> {
    // This is a simplified version - in a real app, you'd track changes in a separate audit table
    // For now, we'll just return recently updated watchlisted items
    const sinceDate = since || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

    const query = `
      SELECT 
        tp.id as trade_post_id,
        'status_change' as update_type,
        NULL as old_value,
        tp.is_active as new_value,
        tp.updated_at,
        json_build_object(
          'id', tp.id,
          'title', tp.title,
          'trade_type', tp.trade_type,
          'value_estimate', tp.value_estimate,
          'images', tp.images,
          'user', json_build_object(
            'username', u.username,
            'first_name', u.first_name,
            'last_name', u.last_name
          )
        ) as trade_post
      FROM user_watchlists uw
      JOIN trade_posts tp ON uw.trade_post_id = tp.id
      JOIN users u ON tp.user_id = u.id
      WHERE uw.user_id = $1 
        AND tp.updated_at > $2
      ORDER BY tp.updated_at DESC
    `;

    const result = await pool.query(query, [userId, sinceDate]);
    return result.rows;
  }

  static async clearWatchlist(userId: number): Promise<number> {
    const query = `
      DELETE FROM user_watchlists 
      WHERE user_id = $1
      RETURNING id
    `;

    const result = await pool.query(query, [userId]);
    return result.rows.length;
  }
}