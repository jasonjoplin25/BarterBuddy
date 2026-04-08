import fs from 'fs';
import path from 'path';
import pool from '../config/database';

async function setupDatabase() {
  try {
    console.log('🗄️  Setting up Barter Buddy database...');
    
    // Read the schema file
    const schemaPath = path.join(__dirname, '../config/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute the schema
    await pool.query(schema);
    
    console.log('✅ Database schema created successfully!');
    console.log('📋 Tables created:');
    console.log('   • users');
    console.log('   • categories');
    console.log('   • trade_posts');
    console.log('   • trade_requests');
    console.log('   • messages');
    console.log('   • user_ratings');
    console.log('   • user_sessions');
    console.log('   • notifications');
    console.log('');
    console.log('🎯 Default categories added:');
    console.log('   • Electronics, Home & Garden, Clothing & Fashion');
    console.log('   • Books & Media, Sports & Recreation, Vehicles');
    console.log('   • Tools & Equipment, Health & Beauty, Food & Cooking');
    console.log('   • Services, Art & Crafts, Pets & Animals');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
  } finally {
    await pool.end();
  }
}

// Run the setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

export { setupDatabase };