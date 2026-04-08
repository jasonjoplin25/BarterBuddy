import pool from '../config/database';

export interface Rating {
  id: number;
  rater_id: number;
  rated_user_id: number;
  trade_request_id?: number;
  rating: number;
  comment?: string;
  created_at: Date;
  rater?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image_url?: string;
  };
  trade_request?: {
    id: number;
    trade_post_id: number;
    trade_title?: string;
  };
}

export interface CreateRatingInput {
  rated_user_id: number;
  trade_request_id?: number;
  rating: number;
  comment?: string;
}

export class RatingModel {
  static async create(raterId: number, data: CreateRatingInput): Promise<Rating> {
    const {
      rated_user_id,
      trade_request_id,
      rating,
      comment
    } = data;

    // Check if rating already exists for this trade
    if (trade_request_id) {
      const existingQuery = `
        SELECT id FROM user_ratings 
        WHERE rater_id = $1 AND rated_user_id = $2 AND trade_request_id = $3
      `;
      const existingResult = await pool.query(existingQuery, [raterId, rated_user_id, trade_request_id]);
      
      if (existingResult.rows.length > 0) {
        throw new Error('You have already rated this user for this trade');
      }
    }

    // Insert the rating
    const query = `
      INSERT INTO user_ratings (rater_id, rated_user_id, trade_request_id, rating, comment)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [raterId, rated_user_id, trade_request_id || null, rating, comment || null];
    const result = await pool.query(query, values);
    
    // Update user's average rating and total ratings
    await this.updateUserRating(rated_user_id);
    
    return result.rows[0];
  }

  static async findByUserId(userId: number): Promise<Rating[]> {
    const query = `
      SELECT 
        r.*,
        json_build_object(
          'id', rater.id,
          'username', rater.username,
          'first_name', rater.first_name,
          'last_name', rater.last_name,
          'profile_image_url', rater.profile_image_url
        ) as rater,
        json_build_object(
          'id', tr.id,
          'trade_post_id', tr.trade_post_id,
          'trade_title', tp.title
        ) as trade_request
      FROM user_ratings r
      JOIN users rater ON r.rater_id = rater.id
      LEFT JOIN trade_requests tr ON r.trade_request_id = tr.id
      LEFT JOIN trade_posts tp ON tr.trade_post_id = tp.id
      WHERE r.rated_user_id = $1
      ORDER BY r.created_at DESC
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async findByRaterId(raterId: number): Promise<Rating[]> {
    const query = `
      SELECT 
        r.*,
        json_build_object(
          'id', rated_user.id,
          'username', rated_user.username,
          'first_name', rated_user.first_name,
          'last_name', rated_user.last_name,
          'profile_image_url', rated_user.profile_image_url
        ) as rated_user,
        json_build_object(
          'id', tr.id,
          'trade_post_id', tr.trade_post_id,
          'trade_title', tp.title
        ) as trade_request
      FROM user_ratings r
      JOIN users rated_user ON r.rated_user_id = rated_user.id
      LEFT JOIN trade_requests tr ON r.trade_request_id = tr.id
      LEFT JOIN trade_posts tp ON tr.trade_post_id = tp.id
      WHERE r.rater_id = $1
      ORDER BY r.created_at DESC
    `;

    const result = await pool.query(query, [raterId]);
    return result.rows;
  }

  static async delete(ratingId: number, raterId: number): Promise<boolean> {
    const query = `
      DELETE FROM user_ratings 
      WHERE id = $1 AND rater_id = $2
      RETURNING rated_user_id
    `;

    const result = await pool.query(query, [ratingId, raterId]);
    
    if (result.rows.length > 0) {
      // Update the user's rating after deletion
      await this.updateUserRating(result.rows[0].rated_user_id);
      return true;
    }
    
    return false;
  }

  static async updateUserRating(userId: number): Promise<void> {
    const query = `
      UPDATE users 
      SET 
        rating = COALESCE((
          SELECT ROUND(AVG(rating)::numeric, 2) 
          FROM user_ratings 
          WHERE rated_user_id = $1
        ), 0),
        total_ratings = COALESCE((
          SELECT COUNT(*) 
          FROM user_ratings 
          WHERE rated_user_id = $1
        ), 0)
      WHERE id = $1
    `;

    await pool.query(query, [userId]);
  }

  static async canRate(raterId: number, ratedUserId: number, tradeRequestId?: number): Promise<{ canRate: boolean; reason?: string }> {
    // Can't rate yourself
    if (raterId === ratedUserId) {
      return { canRate: false, reason: 'You cannot rate yourself' };
    }

    // If trade request is specified, check if both users were involved
    if (tradeRequestId) {
      const tradeQuery = `
        SELECT from_user_id, to_user_id, status 
        FROM trade_requests 
        WHERE id = $1
      `;
      const tradeResult = await pool.query(tradeQuery, [tradeRequestId]);
      
      if (tradeResult.rows.length === 0) {
        return { canRate: false, reason: 'Trade request not found' };
      }

      const trade = tradeResult.rows[0];
      
      // Check if the rater was involved in the trade
      if (trade.from_user_id !== raterId && trade.to_user_id !== raterId) {
        return { canRate: false, reason: 'You were not involved in this trade' };
      }

      // Check if the rated user was involved in the trade
      if (trade.from_user_id !== ratedUserId && trade.to_user_id !== ratedUserId) {
        return { canRate: false, reason: 'The user you are trying to rate was not involved in this trade' };
      }

      // Check if trade is completed
      if (trade.status !== 'completed') {
        return { canRate: false, reason: 'You can only rate users after completing a trade' };
      }

      // Check if already rated this user for this trade
      const existingQuery = `
        SELECT id FROM user_ratings 
        WHERE rater_id = $1 AND rated_user_id = $2 AND trade_request_id = $3
      `;
      const existingResult = await pool.query(existingQuery, [raterId, ratedUserId, tradeRequestId]);
      
      if (existingResult.rows.length > 0) {
        return { canRate: false, reason: 'You have already rated this user for this trade' };
      }
    }

    return { canRate: true };
  }
}