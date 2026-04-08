-- Migration to add user_settings table
CREATE TABLE user_settings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_settings JSONB DEFAULT '{
        "email_messages": true,
        "email_trades": true,
        "push_notifications": false,
        "weekly_recommendations": true
    }'::jsonb,
    privacy_settings JSONB DEFAULT '{
        "public_profile": true,
        "show_location": true,
        "allow_messages": true,
        "show_online_status": false
    }'::jsonb,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create index for faster lookups
CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);