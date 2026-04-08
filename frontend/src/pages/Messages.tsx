import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  List, 
  ListItem, 
  ListItemButton,
  ListItemAvatar, 
  ListItemText, 
  Avatar, 
  TextField, 
  Button, 
  Badge,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageService, Message, Conversation, SendMessageInput } from '../services/messageService';

function Messages() {
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await MessageService.getConversations();
      if (response.success && response.data) {
        setConversations(response.data);
      } else {
        setError(response.message || 'Failed to load conversations');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: number) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await MessageService.getMessages(otherUserId);
      if (response.success && response.data) {
        setMessages(response.data);
        // Mark messages as read
        await MessageService.markAsRead(otherUserId);
        // Update unread count in conversations
        setConversations(prevConversations =>
          prevConversations.map(conv =>
            conv.other_user.id === otherUserId
              ? { ...conv, unread_count: 0 }
              : conv
          )
        );
      } else {
        setError(response.message || 'Failed to load messages');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sendingMessage) return;

    setSendingMessage(true);
    setError('');

    try {
      const messageData: SendMessageInput = {
        recipient_id: selectedConversation,
        content: newMessage.trim()
      };

      const response = await MessageService.sendMessage(messageData);
      
      if (response.success && response.data) {
        // Add the new message to the current messages
        setMessages(prevMessages => [...prevMessages, response.data!]);
        
        // Update the conversation's last message
        setConversations(prevConversations =>
          prevConversations.map(conv =>
            conv.other_user.id === selectedConversation
              ? {
                  ...conv,
                  last_message: {
                    content: newMessage.trim(),
                    created_at: new Date().toISOString(),
                    sender_id: user?.id || 0
                  }
                }
              : conv
          )
        );
        
        setNewMessage('');
      } else {
        setError(response.message || 'Failed to send message');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setSendingMessage(false);
    }
  };

  const selectedConversationData = conversations.find(c => c.other_user.id === selectedConversation);

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const formatConversationTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes < 1 ? 'now' : `${minutes}m ago`;
      }
      return `${hours}h ago`;
    }
    if (days === 1) return 'yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        padding: '2rem',
      }}
    >
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" className="shimmer-text">
            Messages 💬
          </Typography>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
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
            Back to Dashboard
          </motion.button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, backgroundColor: 'rgba(211, 47, 47, 0.1)' }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 3, height: '70vh' }}>
          {/* Conversations List */}
          <Paper sx={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 2,
            overflow: 'hidden'
          }}>
            <Box sx={{ p: 2, borderBottom: '1px solid rgba(139, 92, 246, 0.2)' }}>
              <Typography variant="h6" sx={{ color: '#8b5cf6' }}>
                Conversations ({conversations.length})
              </Typography>
            </Box>
            
            {loading && conversations.length === 0 ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress sx={{ color: '#8b5cf6' }} />
              </Box>
            ) : conversations.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography sx={{ color: '#a1a1aa', mb: 2 }}>
                  No conversations yet
                </Typography>
                <Typography variant="body2" sx={{ color: '#6b7280' }}>
                  Start browsing trades to connect with other traders
                </Typography>
              </Box>
            ) : (
              <List sx={{ p: 0, height: 'calc(100% - 80px)', overflow: 'auto' }}>
                {conversations.map((conversation) => (
                  <ListItem key={conversation.other_user.id} disablePadding>
                    <ListItemButton
                      selected={selectedConversation === conversation.other_user.id}
                      onClick={() => setSelectedConversation(conversation.other_user.id)}
                      sx={{
                        '&.Mui-selected': {
                          backgroundColor: 'rgba(139, 92, 246, 0.2)',
                          '&:hover': { backgroundColor: 'rgba(139, 92, 246, 0.3)' }
                        },
                        '&:hover': { backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar 
                          src={conversation.other_user.profile_image_url ? `http://localhost:3001${conversation.other_user.profile_image_url}` : undefined}
                          sx={{ bgcolor: '#8b5cf6' }}
                        >
                          {!conversation.other_user.profile_image_url && conversation.other_user.first_name[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: 'white', fontWeight: 500 }}>
                              {conversation.other_user.first_name} {conversation.other_user.last_name}
                            </span>
                            {conversation.unread_count > 0 && (
                              <Badge badgeContent={conversation.unread_count} color="error" />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            {conversation.trade_title && (
                              <Chip 
                                label={conversation.trade_title} 
                                size="small" 
                                sx={{ 
                                  backgroundColor: 'rgba(99, 102, 241, 0.2)', 
                                  color: '#6366f1',
                                  fontSize: '0.7rem',
                                  alignSelf: 'flex-start'
                                }} 
                              />
                            )}
                            <span style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                              {conversation.last_message.content}
                            </span>
                            <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                              {formatConversationTime(conversation.last_message.created_at)} • ⭐ {conversation.other_user.rating.toFixed(1)}
                            </span>
                          </Box>
                        }
                        primaryTypographyProps={{ component: 'div' }}
                        secondaryTypographyProps={{ component: 'div' }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>

          {/* Message Thread */}
          <Paper sx={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column'
          }}>
            {selectedConversation ? (
              <>
                {/* Chat Header */}
                <Box sx={{ 
                  p: 2, 
                  borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}>
                  <Avatar 
                    src={selectedConversationData?.other_user.profile_image_url ? `http://localhost:3001${selectedConversationData.other_user.profile_image_url}` : undefined}
                    sx={{ bgcolor: '#8b5cf6' }}
                  >
                    {!selectedConversationData?.other_user.profile_image_url && selectedConversationData?.other_user.first_name[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ color: 'white' }}>
                      {selectedConversationData?.other_user.first_name} {selectedConversationData?.other_user.last_name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#a1a1aa' }}>
                      @{selectedConversationData?.other_user.username} • ⭐ {selectedConversationData?.other_user.rating.toFixed(1)}
                    </Typography>
                  </Box>
                  {selectedConversationData?.trade_title && (
                    <Chip 
                      label={`Trading: ${selectedConversationData.trade_title}`}
                      sx={{ 
                        backgroundColor: 'rgba(139, 92, 246, 0.2)', 
                        color: '#8b5cf6',
                        ml: 'auto'
                      }}
                    />
                  )}
                </Box>

                {/* Messages */}
                <Box sx={{ 
                  flexGrow: 1, 
                  p: 2, 
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2
                }}>
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress sx={{ color: '#8b5cf6' }} />
                    </Box>
                  ) : messages.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography sx={{ color: '#a1a1aa' }}>
                        No messages yet. Start the conversation!
                      </Typography>
                    </Box>
                  ) : (
                    messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                          alignSelf: message.sender_id === user?.id ? 'flex-end' : 'flex-start',
                          maxWidth: '70%'
                        }}
                      >
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            backgroundColor: message.sender_id === user?.id 
                              ? 'rgba(139, 92, 246, 0.8)' 
                              : 'rgba(99, 102, 241, 0.3)',
                            color: 'white'
                          }}
                        >
                          <Typography variant="body1">
                            {message.content}
                          </Typography>
                          <Typography variant="caption" sx={{ 
                            color: message.sender_id === user?.id ? 'rgba(255,255,255,0.8)' : '#a1a1aa',
                            display: 'block',
                            mt: 0.5
                          }}>
                            {formatMessageTime(message.created_at)}
                          </Typography>
                        </Box>
                      </motion.div>
                    ))
                  )}
                </Box>

                {/* Message Input */}
                <Box sx={{ p: 2, borderTop: '1px solid rgba(139, 92, 246, 0.2)' }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      variant="outlined"
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                      multiline
                      maxRows={3}
                      disabled={sendingMessage}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          color: 'white',
                          '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                          '&:hover fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                          '&.Mui-focused fieldset': { borderColor: '#8b5cf6' },
                        }
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendingMessage}
                      sx={{
                        background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                        '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' },
                        '&:disabled': { opacity: 0.5 },
                        minWidth: '80px'
                      }}
                    >
                      {sendingMessage ? <CircularProgress size={20} color="inherit" /> : 'Send'}
                    </Button>
                  </Box>
                </Box>
              </>
            ) : (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%',
                flexDirection: 'column',
                gap: 2
              }}>
                <Typography variant="h5" sx={{ color: '#8b5cf6' }}>
                  💬 Select a conversation
                </Typography>
                <Typography sx={{ color: '#a1a1aa', textAlign: 'center' }}>
                  Choose a conversation from the left to start chatting with other traders
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>

        {/* Quick Actions */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" className="shimmer-text" sx={{ mb: 2 }}>
            Quick Actions
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 2 }}>
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() => navigate('/browse')}
              style={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                🔍 Find Traders
              </Typography>
              <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                Browse trades and start conversations
              </Typography>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() => navigate('/post-trade')}
              style={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                📝 Post Trade
              </Typography>
              <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                List something to attract traders
              </Typography>
            </motion.div>
          </Box>
        </Box>
      </Container>
    </motion.div>
  );
}

export default Messages;