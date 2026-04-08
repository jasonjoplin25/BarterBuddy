import pool from '../config/database';

export interface Message {
  id: number;
  trade_request_id?: number;
  trade_post_id?: number;
  sender_id: number;
  recipient_id: number;
  content: string;
  message_type: 'text' | 'image' | 'file' | 'trade_update';
  is_read: boolean;
  created_at: Date;
  sender?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
  recipient?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
}

export interface Conversation {
  id: number;
  other_user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    rating: number;
    location?: string;
    profile_image_url?: string;
  };
  last_message: {
    content: string;
    created_at: Date;
    sender_id: number;
  };
  unread_count: number;
  trade_title?: string;
}

export interface CreateMessageInput {
  recipient_id: number;
  content: string;
  trade_request_id?: number;
  trade_post_id?: number;
  message_type?: 'text' | 'image' | 'file' | 'trade_update';
}

export class MessageModel {
  static async create(senderId: number, data: CreateMessageInput): Promise<Message> {
    const {
      recipient_id,
      content,
      trade_request_id,
      trade_post_id,
      message_type = 'text'
    } = data;

    const query = `
      INSERT INTO messages (sender_id, recipient_id, content, trade_request_id, trade_post_id, message_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [senderId, recipient_id, content, trade_request_id || null, trade_post_id || null, message_type];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getConversations(userId: number): Promise<Conversation[]> {
    const query = `
      WITH latest_messages AS (
        SELECT DISTINCT ON (
          CASE 
            WHEN sender_id = $1 THEN recipient_id 
            ELSE sender_id 
          END
        )
        id,
        sender_id,
        recipient_id,
        content,
        created_at,
        CASE 
          WHEN sender_id = $1 THEN recipient_id 
          ELSE sender_id 
        END as other_user_id
        FROM messages 
        WHERE sender_id = $1 OR recipient_id = $1
        ORDER BY other_user_id, created_at DESC
      ),
      unread_counts AS (
        SELECT 
          sender_id as other_user_id,
          COUNT(*) as unread_count
        FROM messages 
        WHERE recipient_id = $1 AND is_read = false
        GROUP BY sender_id
      )
      SELECT 
        lm.other_user_id as id,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'rating', u.rating,
          'location', u.location,
          'profile_image_url', u.profile_image_url
        ) as other_user,
        json_build_object(
          'content', lm.content,
          'created_at', lm.created_at,
          'sender_id', lm.sender_id
        ) as last_message,
        COALESCE(uc.unread_count, 0) as unread_count,
        tp.title as trade_title
      FROM latest_messages lm
      JOIN users u ON u.id = lm.other_user_id
      LEFT JOIN unread_counts uc ON uc.other_user_id = u.id
      LEFT JOIN trade_requests tr ON tr.id = lm.id
      LEFT JOIN trade_posts tp ON tp.id = tr.trade_post_id
      ORDER BY lm.created_at DESC
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async getConversationMessages(userId: number, otherUserId: number): Promise<Message[]> {
    const query = `
      SELECT 
        m.*,
        json_build_object(
          'id', sender.id,
          'username', sender.username,
          'first_name', sender.first_name,
          'last_name', sender.last_name
        ) as sender
      FROM messages m
      JOIN users sender ON sender.id = m.sender_id
      WHERE (m.sender_id = $1 AND m.recipient_id = $2) 
         OR (m.sender_id = $2 AND m.recipient_id = $1)
      ORDER BY m.created_at ASC
    `;

    const result = await pool.query(query, [userId, otherUserId]);
    return result.rows;
  }

  static async markAsRead(userId: number, otherUserId: number): Promise<void> {
    const query = `
      UPDATE messages 
      SET is_read = true
      WHERE recipient_id = $1 AND sender_id = $2 AND is_read = false
    `;

    await pool.query(query, [userId, otherUserId]);
  }

  static async delete(messageId: number, userId: number): Promise<boolean> {
    const query = `
      DELETE FROM messages 
      WHERE id = $1 AND sender_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [messageId, userId]);
    return result.rows.length > 0;
  }
}