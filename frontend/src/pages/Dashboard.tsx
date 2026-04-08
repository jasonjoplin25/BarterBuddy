import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Box, Typography, Container, Badge } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageService } from '../services/messageService';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await MessageService.getConversations();
      if (response.success && response.data) {
        const totalUnread = response.data.reduce((sum, conversation) => sum + conversation.unread_count, 0);
        setUnreadCount(totalUnread);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        padding: '2rem',
      }}
    >
      <Container maxWidth="lg">
        {/* Header with user info and logout */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <div>
            <Typography variant="h3" className="shimmer-text" sx={{ mb: 1 }}>
              Welcome back, {user?.first_name}! 🎉
            </Typography>
            <Typography variant="h6" sx={{ color: '#8b5cf6' }}>
              @{user?.username} • {user?.location || 'Location not set'}
            </Typography>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLogout}
            style={{
              background: 'rgba(139, 92, 246, 0.2)',
              border: '1px solid rgba(139, 92, 246, 0.5)',
              color: '#8b5cf6',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            Logout
          </motion.button>
        </Box>

        <Typography variant="body1" sx={{ color: '#8b5cf6', mb: 4, fontSize: '1.2rem' }}>
          This is where the magic happens - start trading goods and services with your community!
        </Typography>
        
        <Box sx={{ mt: 4, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3 }}>
          {[
            { name: 'Browse Trades', desc: 'Discover items and services available for trade', icon: '🔍', path: '/browse' },
            { name: 'Post a Trade', desc: 'List your goods or services for others to see', icon: '📝', path: '/post-trade' },
            { name: 'Messages', desc: 'Chat with other traders and negotiate deals', icon: '💬', path: '/messages' },
            { name: 'Profile', desc: 'Manage your account and view your ratings', icon: '👤', path: '/profile' },
            ...(user?.is_verified ? [
              { name: 'My Watchlist', desc: 'View and manage your saved trades', icon: '❤️', path: '/watchlist' }
            ] : []),
            ...(user?.role === 'admin' ? [
              { name: 'Admin: Verification', desc: 'Review and approve user verification requests', icon: '🛡️', path: '/admin/verification' }
            ] : [])
          ].map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.3 }}
              whileHover={{ scale: 1.05, y: -5 }}
              onClick={() => handleNavigation(item.path)}
              style={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: 16,
                padding: '2rem',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <Typography variant="h4" sx={{ mb: 1, position: 'relative', display: 'inline-block' }}>
                {item.name === 'Messages' && unreadCount > 0 ? (
                  <Badge 
                    badgeContent={unreadCount} 
                    color="error"
                    sx={{
                      '& .MuiBadge-badge': {
                        right: -8,
                        top: -8,
                        fontWeight: 600
                      }
                    }}
                  >
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </Typography>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                {item.name}
              </Typography>
              <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                {item.desc}
              </Typography>
            </motion.div>
          ))}
        </Box>

        {/* User stats */}
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" className="shimmer-text" sx={{ mb: 3 }}>
            Your Trading Stats
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
            {[
              { label: 'Rating', value: (user?.rating ? Number(user.rating).toFixed(1) : '0.0'), suffix: '⭐' },
              { label: 'Total Ratings', value: user?.total_ratings || 0, suffix: '👥' },
              { label: 'Member Since', value: new Date(user?.created_at || '').toLocaleDateString(), suffix: '📅' },
              { label: 'Status', value: user?.is_verified ? 'Verified' : 'Unverified', suffix: user?.is_verified ? '✅' : '⏳' }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                style={{
                  background: 'rgba(26, 26, 46, 0.6)',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(139, 92, 246, 0.1)',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 0.5 }}>
                  {stat.value} {stat.suffix}
                </Typography>
                <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                  {stat.label}
                </Typography>
              </motion.div>
            ))}
          </Box>
        </Box>
      </Container>
    </motion.div>
  );
}

export default Dashboard;