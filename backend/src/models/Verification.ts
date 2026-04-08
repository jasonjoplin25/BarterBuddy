import pool from '../config/database';

export interface VerificationRequest {
  id: number;
  user_id: number;
  id_document_url?: string;
  address_document_url?: string;
  phone_verification_code?: string;
  phone_verified_at?: Date;
  documents_type?: 'passport' | 'drivers_license' | 'national_id' | 'utility_bill';
  notes?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'requires_additional_docs';
  reviewed_by?: number;
  reviewed_at?: Date;
  rejection_reason?: string;
  created_at: Date;
  updated_at: Date;
  user?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  reviewer?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
}

export interface CreateVerificationRequestInput {
  id_document_url?: string;
  address_document_url?: string;
  documents_type?: 'passport' | 'drivers_license' | 'national_id' | 'utility_bill';
  notes?: string;
}

export interface UpdateVerificationRequestInput {
  status?: 'pending' | 'under_review' | 'approved' | 'rejected' | 'requires_additional_docs';
  rejection_reason?: string;
  notes?: string;
}

export class VerificationModel {
  static async create(userId: number, data: CreateVerificationRequestInput): Promise<VerificationRequest> {
    const {
      id_document_url,
      address_document_url,
      documents_type,
      notes
    } = data;

    // Check if user already has a pending verification request
    const existingQuery = `
      SELECT id FROM verification_requests 
      WHERE user_id = $1 AND status IN ('pending', 'under_review', 'requires_additional_docs')
    `;
    const existingResult = await pool.query(existingQuery, [userId]);
    
    if (existingResult.rows.length > 0) {
      throw new Error('You already have a pending verification request');
    }

    const query = `
      INSERT INTO verification_requests (user_id, id_document_url, address_document_url, documents_type, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [userId, id_document_url || null, address_document_url || null, documents_type || null, notes || null];
    const result = await pool.query(query, values);
    
    return result.rows[0];
  }

  static async findByUserId(userId: number): Promise<VerificationRequest | null> {
    const query = `
      SELECT 
        vr.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'email', u.email
        ) as user,
        json_build_object(
          'id', reviewer.id,
          'username', reviewer.username,
          'first_name', reviewer.first_name,
          'last_name', reviewer.last_name
        ) as reviewer
      FROM verification_requests vr
      JOIN users u ON vr.user_id = u.id
      LEFT JOIN users reviewer ON vr.reviewed_by = reviewer.id
      WHERE vr.user_id = $1
      ORDER BY vr.created_at DESC
      LIMIT 1
    `;

    const result = await pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  static async findById(requestId: number): Promise<VerificationRequest | null> {
    const query = `
      SELECT 
        vr.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'email', u.email
        ) as user,
        json_build_object(
          'id', reviewer.id,
          'username', reviewer.username,
          'first_name', reviewer.first_name,
          'last_name', reviewer.last_name
        ) as reviewer
      FROM verification_requests vr
      JOIN users u ON vr.user_id = u.id
      LEFT JOIN users reviewer ON vr.reviewed_by = reviewer.id
      WHERE vr.id = $1
    `;

    const result = await pool.query(query, [requestId]);
    return result.rows[0] || null;
  }

  static async findAll(filters?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<VerificationRequest[]> {
    let query = `
      SELECT 
        vr.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'email', u.email
        ) as user,
        json_build_object(
          'id', reviewer.id,
          'username', reviewer.username,
          'first_name', reviewer.first_name,
          'last_name', reviewer.last_name
        ) as reviewer
      FROM verification_requests vr
      JOIN users u ON vr.user_id = u.id
      LEFT JOIN users reviewer ON vr.reviewed_by = reviewer.id
    `;

    const values: any[] = [];
    let paramCount = 1;

    if (filters?.status) {
      query += ` WHERE vr.status = $${paramCount}`;
      values.push(filters.status);
      paramCount++;
    }

    query += ` ORDER BY vr.created_at DESC`;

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

  static async update(requestId: number, reviewerId: number, data: UpdateVerificationRequestInput): Promise<VerificationRequest | null> {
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

    updates.push(`reviewed_by = $${paramCount}`);
    values.push(reviewerId);
    paramCount++;

    updates.push(`reviewed_at = NOW()`);
    updates.push(`updated_at = NOW()`);

    const query = `
      UPDATE verification_requests 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    values.push(requestId);

    const result = await pool.query(query, values);
    
    // If approved, update user's is_verified status
    if (result.rows.length > 0 && data.status === 'approved') {
      await pool.query('UPDATE users SET is_verified = true WHERE id = $1', [result.rows[0].user_id]);
    } else if (result.rows.length > 0 && data.status === 'rejected') {
      await pool.query('UPDATE users SET is_verified = false WHERE id = $1', [result.rows[0].user_id]);
    }
    
    return result.rows[0] || null;
  }

  static async delete(requestId: number, userId: number): Promise<boolean> {
    const query = `
      DELETE FROM verification_requests 
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `;

    const result = await pool.query(query, [requestId, userId]);
    return result.rows.length > 0;
  }

  static async generatePhoneVerificationCode(userId: number): Promise<string> {
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
    
    const query = `
      UPDATE verification_requests 
      SET phone_verification_code = $1, updated_at = NOW()
      WHERE user_id = $2 AND status IN ('pending', 'requires_additional_docs')
      RETURNING id
    `;

    const result = await pool.query(query, [code, userId]);
    
    if (result.rows.length === 0) {
      throw new Error('No pending verification request found');
    }
    
    // TODO: In a real app, send SMS here
    console.log(`Phone verification code for user ${userId}: ${code}`);
    
    return code;
  }

  static async verifyPhoneCode(userId: number, code: string): Promise<boolean> {
    const query = `
      UPDATE verification_requests 
      SET phone_verified_at = NOW(), updated_at = NOW()
      WHERE user_id = $1 AND phone_verification_code = $2 AND phone_verified_at IS NULL
      RETURNING id
    `;

    const result = await pool.query(query, [userId, code]);
    return result.rows.length > 0;
  }
}