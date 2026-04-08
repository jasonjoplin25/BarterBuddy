import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  Button, 
  Avatar, 
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Modal
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { TradeService } from '../services/tradeService';
import { MessageService } from '../services/messageService';
import { WatchlistService } from '../services/watchlistService';
import { TradePost } from '../types';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CloseIcon from '@mui/icons-material/Close';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

function TradeDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trade, setTrade] = useState<TradePost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showMessageDialog, setShowMessageDialog] = useState(false);
  const [showOfferDialog, setShowOfferDialog] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [offerText, setOfferText] = useState('');
  const [success, setSuccess] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [currentFullscreenIndex, setCurrentFullscreenIndex] = useState(0);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  useEffect(() => {
    fetchTradeDetail();
  }, [id]);

  useEffect(() => {
    if (trade?.id && user?.is_verified) {
      checkWatchlistStatus();
    }
  }, [trade?.id, user?.is_verified]);

  const fetchTradeDetail = async () => {
    if (!id) {
      setError('Invalid trade ID');
      setLoading(false);
      return;
    }

    try {
      console.log('Fetching trade with ID:', id);
      const response = await TradeService.getTradeById(parseInt(id));
      console.log('Trade API response:', response);
      
      if (response.success && response.data) {
        setTrade(response.data);
      } else {
        setError(`Failed to load trade: ${response.message || 'Unknown error'}`);
        console.error('Trade fetch error:', response);
      }
    } catch (error) {
      console.error('Trade fetch exception:', error);
      setError(`Failed to load trade details: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    setShowMessageDialog(true);
  };

  const handleMakeOffer = () => {
    setShowOfferDialog(true);
  };

  const sendMessage = async () => {
    if (!trade || !messageText.trim()) return;

    setActionLoading(true);
    setError('');

    try {
      const response = await MessageService.sendMessage({
        recipient_id: trade.user_id,
        content: messageText.trim(),
        trade_post_id: trade.id,
        message_type: 'text'
      });

      if (response.success) {
        setSuccess('Message sent successfully!');
        setMessageText('');
        setShowMessageDialog(false);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to send message');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('Failed to send message');
      setTimeout(() => setError(''), 3000);
    } finally {
      setActionLoading(false);
    }
  };

  const sendOffer = async () => {
    if (!trade || !offerText.trim()) return;

    setActionLoading(true);
    setError('');

    try {
      const response = await MessageService.sendMessage({
        recipient_id: trade.user_id,
        content: `Trade Offer: ${offerText.trim()}`,
        trade_post_id: trade.id,
        message_type: 'trade_update'
      });

      if (response.success) {
        setSuccess('Offer sent successfully!');
        setOfferText('');
        setShowOfferDialog(false);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to send offer');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('Failed to send offer');
      setTimeout(() => setError(''), 3000);
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const checkWatchlistStatus = async () => {
    if (!trade?.id || !user?.is_verified) return;

    try {
      const response = await WatchlistService.checkWatchlistStatus(trade.id);
      if (response.success && response.data) {
        setIsInWatchlist(response.data.is_in_watchlist);
      }
    } catch (error) {
      console.error('Failed to check watchlist status:', error);
    }
  };

  const toggleWatchlist = async () => {
    if (!trade?.id || !user?.is_verified) {
      setError('Watchlist is a premium feature for verified users only');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setWatchlistLoading(true);
    setError('');

    try {
      if (isInWatchlist) {
        const response = await WatchlistService.removeFromWatchlist(trade.id);
        if (response.success) {
          setIsInWatchlist(false);
          setSuccess('Removed from watchlist');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(response.message || 'Failed to remove from watchlist');
          setTimeout(() => setError(''), 3000);
        }
      } else {
        const response = await WatchlistService.addToWatchlist(trade.id);
        if (response.success) {
          setIsInWatchlist(true);
          setSuccess('Added to watchlist');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(response.message || 'Failed to add to watchlist');
          setTimeout(() => setError(''), 3000);
        }
      }
    } catch (error) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    } finally {
      setWatchlistLoading(false);
    }
  };

  const getAllMedia = () => {
    const media = [];
    if (trade?.images) {
      trade.images.forEach(image => media.push({ type: 'image', url: image }));
    }
    if (trade?.video_url) {
      media.push({ type: 'video', url: trade.video_url });
    }
    return media;
  };

  const handlePrevImage = () => {
    const media = getAllMedia();
    setCurrentImageIndex((prev) => prev === 0 ? media.length - 1 : prev - 1);
  };

  const handleNextImage = () => {
    const media = getAllMedia();
    setCurrentImageIndex((prev) => prev === media.length - 1 ? 0 : prev + 1);
  };

  const handlePrevFullscreen = () => {
    const media = getAllMedia();
    setCurrentFullscreenIndex((prev) => prev === 0 ? media.length - 1 : prev - 1);
  };

  const handleNextFullscreen = () => {
    const media = getAllMedia();
    setCurrentFullscreenIndex((prev) => prev === media.length - 1 ? 0 : prev + 1);
  };

  const openFullscreen = (index: number) => {
    setCurrentFullscreenIndex(index);
    setShowFullscreen(true);
  };

  if (loading) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <CircularProgress sx={{ color: '#8b5cf6' }} />
      </Box>
    );
  }

  if (error || !trade) {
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
        <Container maxWidth="lg">
          <Alert severity="error" sx={{ backgroundColor: 'rgba(211, 47, 47, 0.1)' }}>
            {error}
          </Alert>
          <Button 
            onClick={() => navigate('/browse')} 
            sx={{ mt: 2, color: '#8b5cf6' }}
          >
            ← Back to Browse Trades
          </Button>
        </Container>
      </motion.div>
    );
  }

  const isOwnTrade = user?.id === trade.user_id;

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
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Button 
            onClick={() => navigate('/browse')} 
            sx={{ color: '#8b5cf6', mb: 2 }}
          >
            ← Back to Browse Trades
          </Button>
          <Typography variant="h3" className="shimmer-text">
            Trade Details
          </Typography>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 3, backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
            {success}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3, backgroundColor: 'rgba(211, 47, 47, 0.1)' }}>
            {error}
          </Alert>
        )}

        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
          p: 4
        }}>
          {/* Trade Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#8b5cf6', fontWeight: 600, mb: 1 }}>
                {trade.title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={trade.trade_type === 'offer' ? '📤 Offering' : '📥 Seeking'}
                  sx={{
                    backgroundColor: trade.trade_type === 'offer' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: trade.trade_type === 'offer' ? '#22c55e' : '#ef4444'
                  }}
                />
                <Chip 
                  label={`${trade.category?.icon} ${trade.category?.name}`}
                  sx={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}
                />
                <Chip 
                  label={trade.item_type === 'good' ? '📦 Good' : '⚡ Service'}
                  sx={{ backgroundColor: 'rgba(99, 102, 241, 0.2)', color: '#6366f1' }}
                />
                {trade.value_estimate && (
                  <Chip 
                    label={`~$${trade.value_estimate}`}
                    sx={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' }}
                  />
                )}
              </Box>
            </Box>

            {!isOwnTrade && (
              <Box sx={{ display: 'flex', gap: 2 }}>
                {user?.is_verified && (
                  <IconButton
                    onClick={toggleWatchlist}
                    disabled={watchlistLoading}
                    sx={{
                      color: isInWatchlist ? '#ec4899' : '#8b5cf6',
                      border: '1px solid',
                      borderColor: isInWatchlist ? 'rgba(236, 72, 153, 0.5)' : 'rgba(139, 92, 246, 0.5)',
                      '&:hover': { 
                        borderColor: isInWatchlist ? '#ec4899' : '#8b5cf6',
                        backgroundColor: isInWatchlist ? 'rgba(236, 72, 153, 0.1)' : 'rgba(139, 92, 246, 0.1)'
                      }
                    }}
                    title={isInWatchlist ? "Remove from watchlist" : "Add to watchlist"}
                  >
                    {watchlistLoading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : isInWatchlist ? (
                      <FavoriteIcon />
                    ) : (
                      <FavoriteBorderIcon />
                    )}
                  </IconButton>
                )}
                <Button
                  onClick={handleSendMessage}
                  disabled={actionLoading}
                  variant="outlined"
                  sx={{
                    color: '#8b5cf6',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                  }}
                >
                  💬 Message
                </Button>
                <Button
                  onClick={handleMakeOffer}
                  disabled={actionLoading}
                  variant="contained"
                  sx={{
                    background: 'linear-gradient(45deg, #8b5cf6, #6366f1)',
                    '&:hover': { background: 'linear-gradient(45deg, #7c3aed, #4f46e5)' }
                  }}
                >
                  🤝 Make Offer
                </Button>
              </Box>
            )}
          </Box>

          <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 3 }} />

          {/* Trade Description */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
              Description
            </Typography>
            <Typography variant="body1" sx={{ color: '#e5e7eb', lineHeight: 1.6 }}>
              {trade.description}
            </Typography>
          </Box>

          {/* Image/Video Gallery */}
          {getAllMedia().length > 0 && (
            <>
              <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 3 }} />
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                  Media ({getAllMedia().length})
                </Typography>
                
                {/* Main Media Display */}
                <Box sx={{ position: 'relative', mb: 3 }}>
                  {getAllMedia()[currentImageIndex]?.type === 'image' ? (
                    <Box
                      component="img"
                      src={`http://localhost:3001${getAllMedia()[currentImageIndex]?.url}`}
                      alt={trade.title}
                      onClick={() => openFullscreen(currentImageIndex)}
                      sx={{
                        width: '100%',
                        maxHeight: '500px',
                        objectFit: 'contain',
                        borderRadius: '12px',
                        border: '2px solid rgba(139, 92, 246, 0.3)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          border: '2px solid rgba(139, 92, 246, 0.6)',
                          transform: 'scale(1.02)'
                        }
                      }}
                    />
                  ) : (
                    <video
                      src={`http://localhost:3001${getAllMedia()[currentImageIndex]?.url}`}
                      controls
                      style={{
                        width: '100%',
                        maxHeight: '500px',
                        borderRadius: '12px',
                        border: '2px solid rgba(139, 92, 246, 0.3)'
                      }}
                    />
                  )}
                  
                  {/* Fullscreen Button */}
                  {getAllMedia()[currentImageIndex]?.type === 'image' && (
                    <IconButton
                      onClick={() => openFullscreen(currentImageIndex)}
                      sx={{
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.8)'
                        }
                      }}
                    >
                      <FullscreenIcon />
                    </IconButton>
                  )}
                  
                  {/* Navigation Arrows */}
                  {getAllMedia().length > 1 && (
                    <>
                      <IconButton
                        onClick={handlePrevImage}
                        sx={{
                          position: 'absolute',
                          left: 16,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          backgroundColor: 'rgba(0, 0, 0, 0.6)',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)'
                          }
                        }}
                      >
                        <ArrowBackIosIcon />
                      </IconButton>
                      <IconButton
                        onClick={handleNextImage}
                        sx={{
                          position: 'absolute',
                          right: 16,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          backgroundColor: 'rgba(0, 0, 0, 0.6)',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)'
                          }
                        }}
                      >
                        <ArrowForwardIosIcon />
                      </IconButton>
                    </>
                  )}
                  
                  {/* Media Counter */}
                  {getAllMedia().length > 1 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 16,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        color: 'white',
                        px: 2,
                        py: 1,
                        borderRadius: 1,
                        fontSize: '0.875rem'
                      }}
                    >
                      {currentImageIndex + 1} / {getAllMedia().length}
                    </Box>
                  )}
                </Box>
                
                {/* Thumbnail Grid */}
                {getAllMedia().length > 1 && (
                  <Box sx={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', 
                    gap: 1,
                    maxWidth: '600px'
                  }}>
                    {getAllMedia().map((media, index) => (
                      <Box
                        key={index}
                        onClick={() => {
                          setCurrentImageIndex(index);
                          if (media.type === 'image') {
                            openFullscreen(index);
                          }
                        }}
                        sx={{
                          position: 'relative',
                          aspectRatio: '1',
                          cursor: 'pointer',
                          border: currentImageIndex === index ? '2px solid #8b5cf6' : '1px solid rgba(139, 92, 246, 0.3)',
                          borderRadius: 1,
                          overflow: 'hidden',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            border: '2px solid #8b5cf6',
                            transform: 'scale(1.05)'
                          }
                        }}
                      >
                        {media.type === 'image' ? (
                          <img
                            src={`http://localhost:3001${media.url}`}
                            alt={`Thumbnail ${index + 1}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: '100%',
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: 'rgba(139, 92, 246, 0.2)',
                              color: '#8b5cf6',
                              fontSize: '1.5rem'
                            }}
                          >
                            ▶️
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </>
          )}

          <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 3 }} />

          {/* User Info */}
          <Box>
            <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
              Posted By
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                src={trade.user?.profile_image_url ? `http://localhost:3001${trade.user.profile_image_url}` : undefined}
                sx={{
                  width: 48,
                  height: 48,
                  background: 'linear-gradient(45deg, #8b5cf6, #6366f1)',
                  fontSize: '1.2rem'
                }}
              >
                {!trade.user?.profile_image_url && `${trade.user?.first_name?.[0]}${trade.user?.last_name?.[0]}`}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ color: '#e5e7eb' }}>
                  {trade.user?.first_name} {trade.user?.last_name}
                </Typography>
                <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                  @{trade.user?.username} • ⭐ {(trade.user?.rating || 0).toFixed(1)} rating
                </Typography>
                <Typography variant="body2" sx={{ color: '#6b7280' }}>
                  📍 {trade.user?.location || 'Location not specified'}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', my: 3 }} />

          {/* Trade Details */}
          <Box>
            <Typography variant="body2" sx={{ color: '#6b7280' }}>
              Posted on {formatDate(trade.created_at)} • Status: {trade.is_active ? '🟢 Active' : '🔴 Inactive'}
            </Typography>
          </Box>
        </Paper>

        {/* Message Dialog */}
        <Dialog 
          open={showMessageDialog} 
          onClose={() => setShowMessageDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              background: 'rgba(26, 26, 46, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
            }
          }}
        >
          <DialogTitle sx={{ color: '#8b5cf6' }}>
            💬 Send Message to {trade?.user?.first_name}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Your message"
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={`Send a message about "${trade?.title}"...`}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#e5e7eb',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#a1a1aa',
                  '&.Mui-focused': {
                    color: '#8b5cf6',
                  },
                },
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setShowMessageDialog(false)} 
              sx={{ color: '#a1a1aa' }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={sendMessage} 
              disabled={actionLoading || !messageText.trim()}
              sx={{ color: '#8b5cf6' }}
            >
              {actionLoading ? <CircularProgress size={20} sx={{ color: '#8b5cf6' }} /> : 'Send Message'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Offer Dialog */}
        <Dialog 
          open={showOfferDialog} 
          onClose={() => setShowOfferDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              background: 'rgba(26, 26, 46, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
            }
          }}
        >
          <DialogTitle sx={{ color: '#8b5cf6' }}>
            🤝 Make Trade Offer
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Your offer"
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              value={offerText}
              onChange={(e) => setOfferText(e.target.value)}
              placeholder={`Describe what you're offering for "${trade?.title}"...`}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#e5e7eb',
                  '& fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#8b5cf6',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#a1a1aa',
                  '&.Mui-focused': {
                    color: '#8b5cf6',
                  },
                },
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setShowOfferDialog(false)} 
              sx={{ color: '#a1a1aa' }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={sendOffer} 
              disabled={actionLoading || !offerText.trim()}
              sx={{ color: '#8b5cf6' }}
            >
              {actionLoading ? <CircularProgress size={20} sx={{ color: '#8b5cf6' }} /> : 'Send Offer'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Fullscreen Image Modal */}
        <Modal
          open={showFullscreen}
          onClose={() => setShowFullscreen(false)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.9)'
          }}
        >
          <Box sx={{ position: 'relative', maxWidth: '95vw', maxHeight: '95vh', outline: 'none' }}>
            {/* Close Button */}
            <IconButton
              onClick={() => setShowFullscreen(false)}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                zIndex: 2,
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.9)'
                }
              }}
            >
              <CloseIcon />
            </IconButton>

            {/* Image/Video Display */}
            {getAllMedia()[currentFullscreenIndex]?.type === 'image' ? (
              <img
                src={`http://localhost:3001${getAllMedia()[currentFullscreenIndex]?.url}`}
                alt={trade?.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
              />
            ) : (
              <video
                src={`http://localhost:3001${getAllMedia()[currentFullscreenIndex]?.url}`}
                controls
                autoPlay
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  borderRadius: '8px'
                }}
              />
            )}

            {/* Navigation Arrows */}
            {getAllMedia().length > 1 && (
              <>
                <IconButton
                  onClick={handlePrevFullscreen}
                  sx={{
                    position: 'absolute',
                    left: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.9)'
                    }
                  }}
                >
                  <ArrowBackIosIcon />
                </IconButton>
                <IconButton
                  onClick={handleNextFullscreen}
                  sx={{
                    position: 'absolute',
                    right: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.9)'
                    }
                  }}
                >
                  <ArrowForwardIosIcon />
                </IconButton>
              </>
            )}

            {/* Media Counter */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                px: 2,
                py: 1,
                borderRadius: 1,
                fontSize: '1rem'
              }}
            >
              {currentFullscreenIndex + 1} / {getAllMedia().length}
            </Box>
          </Box>
        </Modal>
      </Container>
    </motion.div>
  );
}

export default TradeDetail;