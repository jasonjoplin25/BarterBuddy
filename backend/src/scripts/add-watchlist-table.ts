import pool from '../config/database';

async function addWatchlistTable() {
  try {
    console.log('📋 Adding user_watchlists table...');
    
    // Create user_watchlists table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS user_watchlists (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        trade_post_id INTEGER REFERENCES trade_posts(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, trade_post_id) -- Prevent duplicate watchlist entries
      );
    `;
    
    await pool.query(createTableQuery);
    console.log('✅ user_watchlists table created successfully!');
    
    // Create indexes
    const indexQueries = [
      'CREATE INDEX IF NOT EXISTS idx_user_watchlists_user_id ON user_watchlists(user_id);',
      'CREATE INDEX IF NOT EXISTS idx_user_watchlists_trade_post_id ON user_watchlists(trade_post_id);',
      'CREATE INDEX IF NOT EXISTS idx_user_watchlists_created_at ON user_watchlists(created_at);'
    ];
    
    for (const indexQuery of indexQueries) {
      await pool.query(indexQuery);
    }
    console.log('✅ Indexes created successfully!');
    
    // Add watchlist_count to users table for quick stats
    const addWatchlistCountQuery = `
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS watchlist_count INTEGER DEFAULT 0;
    `;
    
    await pool.query(addWatchlistCountQuery);
    console.log('✅ Added watchlist_count column to users table!');
    
    // Create trigger to update watchlist_count
    const triggerFunctionQuery = `
      CREATE OR REPLACE FUNCTION update_user_watchlist_count()
      RETURNS TRIGGER AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          UPDATE users SET watchlist_count = watchlist_count + 1 WHERE id = NEW.user_id;
          RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
          UPDATE users SET watchlist_count = watchlist_count - 1 WHERE id = OLD.user_id;
          RETURN OLD;
        END IF;
        RETURN NULL;
      END;
      $$ language 'plpgsql';
    `;
    
    await pool.query(triggerFunctionQuery);
    console.log('✅ Created watchlist count trigger function!');
    
    // Create triggers
    const triggerQueries = [
      `CREATE OR REPLACE TRIGGER update_watchlist_count_on_insert
       AFTER INSERT ON user_watchlists
       FOR EACH ROW EXECUTE FUNCTION update_user_watchlist_count();`,
      
      `CREATE OR REPLACE TRIGGER update_watchlist_count_on_delete
       AFTER DELETE ON user_watchlists
       FOR EACH ROW EXECUTE FUNCTION update_user_watchlist_count();`
    ];
    
    for (const triggerQuery of triggerQueries) {
      await pool.query(triggerQuery);
    }
    console.log('✅ Triggers created successfully!');
    
  } catch (error) {
    console.error('❌ Error adding watchlist table:', error);
  } finally {
    await pool.end();
  }
}

// Run the migration if this file is executed directly
if (require.main === module) {
  addWatchlistTable();
}

export { addWatchlistTable };