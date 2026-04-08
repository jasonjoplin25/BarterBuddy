-- Barter Buddy Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    bio TEXT,
    location VARCHAR(255),
    phone VARCHAR(20),
    profile_image_url VARCHAR(500),
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_ratings INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trade posts table
CREATE TABLE IF NOT EXISTS trade_posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    trade_type VARCHAR(20) NOT NULL CHECK (trade_type IN ('offer', 'request')),
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('good', 'service')),
    value_estimate DECIMAL(10,2),
    location VARCHAR(255),
    images TEXT[], -- Array of image URLs
    tags TEXT[],
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trade requests/offers table
CREATE TABLE IF NOT EXISTS trade_requests (
    id SERIAL PRIMARY KEY,
    from_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    to_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    trade_post_id INTEGER REFERENCES trade_posts(id) ON DELETE CASCADE,
    offered_item_title VARCHAR(255),
    offered_item_description TEXT,
    offered_item_type VARCHAR(20) CHECK (offered_item_type IN ('good', 'service')),
    offered_value_estimate DECIMAL(10,2),
    message TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages table for chat functionality
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    trade_request_id INTEGER REFERENCES trade_requests(id) ON DELETE CASCADE,
    sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    recipient_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'trade_update')),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User ratings table
CREATE TABLE IF NOT EXISTS user_ratings (
    id SERIAL PRIMARY KEY,
    rater_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    rated_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    trade_request_id INTEGER REFERENCES trade_requests(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(rater_id, rated_user_id, trade_request_id)
);

-- User sessions table for JWT management
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional data for the notification
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Verification requests table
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
    UNIQUE(user_id) -- Only one verification request per user at a time
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_trade_posts_user_id ON trade_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_trade_posts_category_id ON trade_posts(category_id);
CREATE INDEX IF NOT EXISTS idx_trade_posts_is_active ON trade_posts(is_active);
CREATE INDEX IF NOT EXISTS idx_trade_requests_from_user ON trade_requests(from_user_id);
CREATE INDEX IF NOT EXISTS idx_trade_requests_to_user ON trade_requests(to_user_id);
CREATE INDEX IF NOT EXISTS idx_trade_requests_status ON trade_requests(status);
CREATE INDEX IF NOT EXISTS idx_messages_trade_request ON messages(trade_request_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_verification_requests_user_id ON verification_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON verification_requests(status);

-- Insert default categories
INSERT INTO categories (name, description, icon) VALUES
('Electronics', 'Phones, laptops, gadgets, and electronic devices', 'smartphone'),
('Home & Garden', 'Furniture, decor, gardening tools, and household items', 'home'),
('Clothing & Fashion', 'Clothes, shoes, accessories, and fashion items', 'shirt'),
('Books & Media', 'Books, movies, music, games, and educational materials', 'book'),
('Sports & Recreation', 'Sports equipment, outdoor gear, and recreational items', 'basketball'),
('Vehicles', 'Cars, bikes, motorcycles, and vehicle accessories', 'car'),
('Tools & Equipment', 'Hand tools, power tools, and equipment', 'wrench'),
('Health & Beauty', 'Skincare, makeup, health products, and wellness items', 'heart'),
('Food & Cooking', 'Kitchen items, recipes, cooking services, and food', 'utensils'),
('Services', 'Professional services, tutoring, repairs, and skill exchanges', 'briefcase'),
('Art & Crafts', 'Artwork, craft supplies, handmade items, and creative services', 'palette'),
('Pets & Animals', 'Pet supplies, pet services, and animal-related items', 'paw')
ON CONFLICT (name) DO NOTHING;

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at timestamps
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_trade_posts_updated_at BEFORE UPDATE ON trade_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_trade_requests_updated_at BEFORE UPDATE ON trade_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_verification_requests_updated_at BEFORE UPDATE ON verification_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();