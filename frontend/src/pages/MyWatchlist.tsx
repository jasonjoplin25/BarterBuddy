import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Container,
  Paper,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  Alert,
  CircularProgress,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Delete as DeleteIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  TrendingUp as TrendingUpIcon,
  LocationOn as LocationIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { WatchlistService, WatchlistItem, WatchlistStats, WatchlistOptions } from '../services/watchlistService';

function MyWatchlist() {
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [watchlistStats, setWatchlistStats] = useState<WatchlistStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showClearDialog, setShowClearDialog] = useState(false);
  
  // Filter states
  const [sortBy, setSortBy] = useState<'created_at' | 'title' | 'value_estimate'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [categoryFilter, setCategoryFilter] = useState<number | ''>('');
  const [tradeTypeFilter, setTradeTypeFilter] = useState<'offer' | 'request' | ''>('');

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.is_verified) {
      navigate('/profile?tab=3'); // Redirect to verification tab
      return;
    }
    
    fetchWatchlist();
    fetchWatchlistStats();
  }, [user, page, sortBy, sortOrder, categoryFilter, tradeTypeFilter]);

  const fetchWatchlist = async () => {
    setLoading(true);
    setError('');

    try {
      const options: WatchlistOptions = {
        page,
        limit: 12,
        sortBy,
        sortOrder,
        category: categoryFilter || undefined,
        tradeType: tradeTypeFilter || undefined
      };

      const response = await WatchlistService.getWatchlist(options);
      
      if (response.success && response.data) {
        setWatchlistItems(response.data.items);
        setTotalPages(Math.ceil(response.data.pagination.total / 12));
      } else {
        setError(response.message || 'Failed to load watchlist');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchlistStats = async () => {
    try {
      const response = await WatchlistService.getWatchlistStats();
      if (response.success && response.data) {
        setWatchlistStats(response.data);
      }
    } catch (err) {
      console.error('Failed to load watchlist stats:', err);
    }
  };

  const handleRemoveFromWatchlist = async (tradePostId: number) => {
    try {
      const response = await WatchlistService.removeFromWatchlist(tradePostId);
      
      if (response.success) {
        setWatchlistItems(prev => prev.filter(item => item.trade_post?.id !== tradePostId));
        setSuccess('Trade removed from watchlist');
        setTimeout(() => setSuccess(''), 3000);
        fetchWatchlistStats(); // Update stats
      } else {
        setError(response.message || 'Failed to remove from watchlist');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleClearWatchlist = async () => {
    try {
      const response = await WatchlistService.clearWatchlist();
      
      if (response.success) {
        setWatchlistItems([]);
        setWatchlistStats(null);
        setShowClearDialog(false);
        setSuccess(`Watchlist cleared! Removed ${response.data?.removed_count || 0} items.`);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to clear watchlist');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!user?.is_verified) {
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
        <Container maxWidth="md">
          <Alert severity="warning" sx={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
            <Typography variant="h6" sx={{ color: '#f59e0b', mb: 1 }}>
              🌟 Premium Feature Required
            </Typography>
            <Typography sx={{ color: '#fbbf24' }}>
              Watchlist is a premium feature available only to verified members. Please verify your account to access your watchlist.
            </Typography>
          </Alert>
        </Container>
      </motion.div>
    );
  }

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
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h3" className="shimmer-text">
              My Watchlist 💖
            </Typography>
            <Typography sx={{ color: '#a1a1aa', mt: 1 }}>
              Track your favorite trades and get notified of updates
            </Typography>
          </Box>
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

        {/* Success/Error Messages */}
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

        {/* Stats Cards */}
        {watchlistStats && (
          <Box sx={{ display: 'flex', gap: 3, mb: 4, flexWrap: 'wrap' }}>
            <Box sx={{ flex: '1 1 300px', minWidth: 300 }}>
              <Paper sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                borderRadius: 2,
                p: 3,
                textAlign: 'center'
              }}>
                <FavoriteIcon sx={{ color: '#8b5cf6', fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ color: '#8b5cf6', mb: 1 }}>
                  {watchlistStats.total}
                </Typography>
                <Typography sx={{ color: '#a1a1aa' }}>
                  Total Watched Trades
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: '1 1 300px', minWidth: 300 }}>
              <Paper sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(34, 197, 94, 0.2)',
                borderRadius: 2,
                p: 3,
                textAlign: 'center'
              }}>
                <TrendingUpIcon sx={{ color: '#22c55e', fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ color: '#22c55e', mb: 1 }}>
                  {watchlistStats.by_trade_type.find(t => t.trade_type === 'offer')?.count || 0}
                </Typography>
                <Typography sx={{ color: '#a1a1aa' }}>
                  Offers Watched
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: '1 1 300px', minWidth: 300 }}>
              <Paper sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                borderRadius: 2,
                p: 3,
                textAlign: 'center'
              }}>
                <PersonIcon sx={{ color: '#6366f1', fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ color: '#6366f1', mb: 1 }}>
                  {watchlistStats.by_trade_type.find(t => t.trade_type === 'request')?.count || 0}
                </Typography>
                <Typography sx={{ color: '#a1a1aa' }}>
                  Requests Watched
                </Typography>
              </Paper>
            </Box>
          </Box>
        )}

        {/* Filters */}
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 2,
          p: 3,
          mb: 3
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterIcon sx={{ color: '#8b5cf6' }} />
              <Typography variant="h6" sx={{ color: '#8b5cf6' }}>
                Filters & Sorting
              </Typography>
            </Box>
            
            {watchlistItems.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<ClearIcon />}
                onClick={() => setShowClearDialog(true)}
                sx={{
                  borderColor: 'rgba(239, 68, 68, 0.5)',
                  color: '#ef4444',
                  '&:hover': { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }
                }}
              >
                Clear Watchlist
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <Box sx={{ flex: '1 1 200px', minWidth: 200 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8b5cf6' }}>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  label="Sort By"
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                  }}
                >
                  <MenuItem value="created_at">Date Added</MenuItem>
                  <MenuItem value="title">Title</MenuItem>
                  <MenuItem value="value_estimate">Value</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ flex: '1 1 200px', minWidth: 200 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8b5cf6' }}>Order</InputLabel>
                <Select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  label="Order"
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                  }}
                >
                  <MenuItem value="desc">Newest First</MenuItem>
                  <MenuItem value="asc">Oldest First</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ flex: '1 1 200px', minWidth: 200 }}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#8b5cf6' }}>Trade Type</InputLabel>
                <Select
                  value={tradeTypeFilter}
                  onChange={(e) => setTradeTypeFilter(e.target.value as any)}
                  label="Trade Type"
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                  }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="offer">Offers</MenuItem>
                  <MenuItem value="request">Requests</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </Paper>

        {/* Watchlist Items */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#8b5cf6' }} />
          </Box>
        ) : watchlistItems.length === 0 ? (
          <Paper sx={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 2,
            p: 6,
            textAlign: 'center'
          }}>
            <FavoriteBorderIcon sx={{ fontSize: 80, color: '#6b7280', mb: 2 }} />
            <Typography variant="h5" sx={{ color: '#8b5cf6', mb: 2 }}>
              Your Watchlist is Empty
            </Typography>
            <Typography sx={{ color: '#a1a1aa', mb: 3 }}>
              Start exploring trades and add interesting items to your watchlist to keep track of them.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/browse')}
              sx={{
                background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' }
              }}
            >
              Browse Trades
            </Button>
          </Paper>
        ) : (
          <>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              {watchlistItems.map((item) => (
                <Box key={item.id} sx={{ flex: '1 1 350px', minWidth: 350, maxWidth: 400 }}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card sx={{
                      background: 'rgba(26, 26, 46, 0.8)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: 2,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative'
                    }}>
                      {/* Remove from watchlist button */}
                      <Tooltip title="Remove from watchlist">
                        <IconButton
                          onClick={() => handleRemoveFromWatchlist(item.trade_post!.id)}
                          sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            color: 'white',
                            '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.9)' },
                            zIndex: 1
                          }}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      {/* Trade Image */}
                      {item.trade_post?.images && item.trade_post.images.length > 0 && (
                        <CardMedia
                          component="img"
                          height="200"
                          image={`http://localhost:3001${item.trade_post.images[0]}`}
                          alt={item.trade_post.title}
                          sx={{ objectFit: 'cover' }}
                        />
                      )}

                      <CardContent sx={{ flexGrow: 1 }}>
                        {/* Header */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Chip
                            label={item.trade_post?.trade_type === 'offer' ? 'Offering' : 'Seeking'}
                            size="small"
                            sx={{
                              backgroundColor: item.trade_post?.trade_type === 'offer' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                              color: item.trade_post?.trade_type === 'offer' ? '#22c55e' : '#ef4444'
                            }}
                          />
                          {item.trade_post?.user.is_verified && (
                            <Chip label="✅ Verified" size="small" sx={{ backgroundColor: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }} />
                          )}
                        </Box>

                        {/* Title */}
                        <Typography 
                          variant="h6" 
                          sx={{ color: 'white', mb: 1, cursor: 'pointer' }}
                          onClick={() => navigate(`/trade/${item.trade_post?.id}`)}
                        >
                          {item.trade_post?.title}
                        </Typography>

                        {/* Description */}
                        <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                          {item.trade_post?.description.substring(0, 100)}...
                        </Typography>

                        {/* Details */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationIcon sx={{ fontSize: 16, color: '#6b7280' }} />
                            <Typography variant="body2" sx={{ color: '#6b7280' }}>
                              {item.trade_post?.location || 'Location not specified'}
                            </Typography>
                          </Box>
                          
                          {item.trade_post?.value_estimate && (
                            <Typography variant="body2" sx={{ color: '#22c55e', fontWeight: 600 }}>
                              Estimated Value: ${item.trade_post.value_estimate}
                            </Typography>
                          )}

                          <Typography variant="caption" sx={{ color: '#6b7280' }}>
                            Added to watchlist: {formatDate(item.created_at)}
                          </Typography>
                        </Box>

                        {/* Action Buttons */}
                        <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => navigate(`/trade/${item.trade_post?.id}`)}
                            sx={{
                              color: '#8b5cf6',
                              borderColor: 'rgba(139, 92, 246, 0.5)',
                              '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                            }}
                          >
                            View Details
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Box>
              ))}
            </Box>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  sx={{
                    '& .MuiPaginationItem-root': { color: '#8b5cf6' },
                    '& .Mui-selected': { backgroundColor: 'rgba(139, 92, 246, 0.2)' }
                  }}
                />
              </Box>
            )}
          </>
        )}

        {/* Clear Watchlist Dialog */}
        <Dialog 
          open={showClearDialog} 
          onClose={() => setShowClearDialog(false)}
          PaperProps={{
            sx: {
              background: 'rgba(26, 26, 46, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
            }
          }}
        >
          <DialogTitle sx={{ color: '#ef4444' }}>
            🗑️ Clear Entire Watchlist?
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ color: '#a1a1aa' }}>
              Are you sure you want to remove all {watchlistStats?.total || 0} items from your watchlist? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowClearDialog(false)} sx={{ color: '#a1a1aa' }}>
              Cancel
            </Button>
            <Button onClick={handleClearWatchlist} sx={{ color: '#ef4444' }}>
              Clear Watchlist
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </motion.div>
  );
}

export default MyWatchlist;