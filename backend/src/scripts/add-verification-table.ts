import pool from '../config/database';

async function addVerificationTable() {
  try {
    console.log('📋 Adding verification_requests table...');
    
    // Create verification_requests table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS verification_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        id_document_url VARCHAR(500),
        address_document_url VARCHAR(500),
        phone_verification_code VARCHAR(10),
        phone_verified_at TIMESTAMP WITH TIME ZONE,
        documents_type VARCHAR(50) CHECK (documents_type IN ('passport', 'drivers_license', 'national_id', 'utility_bill')),
        notes TEXT,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'requires_additional_docs')),
        reviewed_by INTEGER REFERENCES users(id),
        reviewed_at TIMESTAMP WITH TIME ZONE,
        rejection_reason TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id)
      );
    `;
    
    await pool.query(createTableQuery);
    console.log('✅ verification_requests table created successfully!');
    
    // Create indexes
    const indexQueries = [
      'CREATE INDEX IF NOT EXISTS idx_verification_requests_user_id ON verification_requests(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON verification_requests(status);'
    ];
    
    for (const indexQuery of indexQueries) {
      await pool.query(indexQuery);
    }
    console.log('✅ Indexes created successfully!');
    
    // Create trigger for updated_at
    const triggerQuery = `
      CREATE OR REPLACE TRIGGER update_verification_requests_updated_at 
      BEFORE UPDATE ON verification_requests 
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;
    
    await pool.query(triggerQuery);
    console.log('✅ Trigger created successfully!');
    
  } catch (error) {
    console.error('❌ Error adding verification table:', error);
  } finally {
    await pool.end();
  }
}

// Run the migration if this file is executed directly
if (require.main === module) {
  addVerificationTable();
}

export { addVerificationTable };