import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Box, Typography, Container, TextField, Select, MenuItem, FormControl, InputLabel, Button, Card, CardContent, Chip, Alert, IconButton, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { TradeService } from '../services/tradeService';
import { WatchlistService } from '../services/watchlistService';
import { useAuth } from '../context/AuthContext';
import { TradePost, Category } from '../types';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

function BrowseTrades() {
  const [trades, setTrades] = useState<TradePost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [watchlistItems, setWatchlistItems] = useState<Set<number>>(new Set());
  const [watchlistLoading, setWatchlistLoading] = useState<Set<number>>(new Set());
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    trade_type: '',
    item_type: '',
    location: ''
  });
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchCategories();
    fetchTrades();
    if (user?.is_verified) {
      fetchWatchlistStatus();
    }
  }, [user?.is_verified]);

  const fetchCategories = async () => {
    const response = await TradeService.getCategories();
    if (response.success && response.data) {
      setCategories(response.data);
    }
  };

  const fetchTrades = async () => {
    setLoading(true);
    setError('');
    
    const filterParams: any = {};
    if (filters.category_id) filterParams.category_id = parseInt(filters.category_id);
    if (filters.trade_type) filterParams.trade_type = filters.trade_type;
    if (filters.item_type) filterParams.item_type = filters.item_type;
    if (filters.search) filterParams.search = filters.search;
    if (filters.location) filterParams.location = filters.location;

    const response = await TradeService.getTrades(filterParams);
    if (response.success && response.data) {
      setTrades(response.data.trades);
    } else {
      setError(response.message || 'Failed to fetch trades');
    }
    setLoading(false);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category_id: '',
      trade_type: '',
      item_type: '',
      location: ''
    });
  };

  const fetchWatchlistStatus = async () => {
    if (!user?.is_verified || trades.length === 0) return;

    try {
      const watchlistResponse = await WatchlistService.getWatchlist();
      if (watchlistResponse.success && watchlistResponse.data) {
        const watchlistTradeIds = new Set(
          watchlistResponse.data.items.map(item => item.trade_post_id)
        );
        setWatchlistItems(watchlistTradeIds);
      }
    } catch (error) {
      console.error('Failed to fetch watchlist status:', error);
    }
  };

  const toggleWatchlist = async (tradeId: number, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent card navigation
    
    if (!user?.is_verified) {
      setError('Watchlist is a premium feature for verified users only');
      setTimeout(() => setError(''), 3000);
      return;
    }

    const newWatchlistLoading = new Set(watchlistLoading);
    newWatchlistLoading.add(tradeId);
    setWatchlistLoading(newWatchlistLoading);

    try {
      const isInWatchlist = watchlistItems.has(tradeId);
      
      if (isInWatchlist) {
        const response = await WatchlistService.removeFromWatchlist(tradeId);
        if (response.success) {
          const newWatchlistItems = new Set(watchlistItems);
          newWatchlistItems.delete(tradeId);
          setWatchlistItems(newWatchlistItems);
          setSuccess('Removed from watchlist');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(response.message || 'Failed to remove from watchlist');
          setTimeout(() => setError(''), 3000);
        }
      } else {
        const response = await WatchlistService.addToWatchlist(tradeId);
        if (response.success) {
          const newWatchlistItems = new Set(watchlistItems);
          newWatchlistItems.add(tradeId);
          setWatchlistItems(newWatchlistItems);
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
      const newWatchlistLoading = new Set(watchlistLoading);
      newWatchlistLoading.delete(tradeId);
      setWatchlistLoading(newWatchlistLoading);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchTrades();
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [filters]);

  useEffect(() => {
    if (trades.length > 0 && user?.is_verified) {
      fetchWatchlistStatus();
    }
  }, [trades.length, user?.is_verified]);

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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" className="shimmer-text">
            Browse Trades 🔍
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

        {/* Search and Filters */}
        <Box sx={{ 
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: 2,
          padding: 3,
          mb: 4,
          border: '1px solid rgba(139, 92, 246, 0.2)',
        }}>
          <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
            Search & Filter
          </Typography>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2, mb: 2 }}>
            <TextField
              label="Search"
              variant="outlined"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search trades..."
              sx={{ 
                '& .MuiOutlinedInput-root': { 
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused fieldset': { borderColor: '#8b5cf6' },
                },
                '& .MuiInputLabel-root': { color: '#8b5cf6' }
              }}
            />

            <FormControl>
              <InputLabel sx={{ color: '#8b5cf6' }}>Category</InputLabel>
              <Select
                value={filters.category_id}
                onChange={(e) => handleFilterChange('category_id', e.target.value)}
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id.toString()}>
                    {category.icon} {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <InputLabel sx={{ color: '#8b5cf6' }}>Trade Type</InputLabel>
              <Select
                value={filters.trade_type}
                onChange={(e) => handleFilterChange('trade_type', e.target.value)}
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="offer">Offering</MenuItem>
                <MenuItem value="request">Requesting</MenuItem>
              </Select>
            </FormControl>

            <FormControl>
              <InputLabel sx={{ color: '#8b5cf6' }}>Item Type</InputLabel>
              <Select
                value={filters.item_type}
                onChange={(e) => handleFilterChange('item_type', e.target.value)}
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="">All Items</MenuItem>
                <MenuItem value="good">Goods</MenuItem>
                <MenuItem value="service">Services</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Button
            onClick={resetFilters}
            variant="outlined"
            sx={{
              color: '#8b5cf6',
              borderColor: 'rgba(139, 92, 246, 0.5)',
              '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
            }}
          >
            Reset Filters
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, backgroundColor: 'rgba(211, 47, 47, 0.1)' }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3, backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
            {success}
          </Alert>
        )}

        {/* Trades Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <Typography sx={{ color: '#8b5cf6' }}>Loading trades...</Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 3 }}>
            {trades.map((trade, index) => (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.03, y: -5 }}
              >
                <Card 
                  onClick={() => navigate(`/trade/${trade.id}`)}
                  sx={{
                    background: 'rgba(26, 26, 46, 0.8)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(139, 92, 246, 0.2)',
                    borderRadius: 2,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 8px 25px rgba(99, 102, 241, 0.3)'
                    }
                  }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="h6" sx={{ color: '#8b5cf6', fontWeight: 600 }}>
                        {trade.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {user?.is_verified && user.id !== trade.user_id && (
                          <IconButton
                            onClick={(event) => toggleWatchlist(trade.id, event)}
                            disabled={watchlistLoading.has(trade.id)}
                            sx={{
                              color: watchlistItems.has(trade.id) ? '#ec4899' : '#8b5cf6',
                              '&:hover': { 
                                backgroundColor: watchlistItems.has(trade.id) ? 'rgba(236, 72, 153, 0.1)' : 'rgba(139, 92, 246, 0.1)'
                              }
                            }}
                            title={watchlistItems.has(trade.id) ? "Remove from watchlist" : "Add to watchlist"}
                          >
                            {watchlistLoading.has(trade.id) ? (
                              <CircularProgress size={20} color="inherit" />
                            ) : watchlistItems.has(trade.id) ? (
                              <FavoriteIcon />
                            ) : (
                              <FavoriteBorderIcon />
                            )}
                          </IconButton>
                        )}
                        <Chip
                          label={trade.trade_type === 'offer' ? '📤 Offering' : '📥 Seeking'}
                          size="small"
                          sx={{
                            backgroundColor: trade.trade_type === 'offer' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: trade.trade_type === 'offer' ? '#22c55e' : '#ef4444'
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Image Display */}
                    {trade.images && trade.images.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <img
                          src={`http://localhost:3001${trade.images[0]}`}
                          alt={trade.title}
                          style={{
                            width: '100%',
                            height: '200px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '1px solid rgba(139, 92, 246, 0.2)'
                          }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        {trade.images.length > 1 && (
                          <Typography variant="caption" sx={{ 
                            color: '#8b5cf6', 
                            display: 'block', 
                            textAlign: 'center', 
                            mt: 1 
                          }}>
                            +{trade.images.length - 1} more {trade.images.length === 2 ? 'image' : 'images'}
                          </Typography>
                        )}
                      </Box>
                    )}

                    <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                      {trade.description.length > 100 
                        ? `${trade.description.substring(0, 100)}...` 
                        : trade.description
                      }
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        label={`${trade.category?.icon} ${trade.category?.name}`}
                        size="small"
                        sx={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}
                      />
                      <Chip 
                        label={trade.item_type === 'good' ? '📦 Good' : '⚡ Service'}
                        size="small"
                        sx={{ backgroundColor: 'rgba(99, 102, 241, 0.2)', color: '#6366f1' }}
                      />
                      {trade.value_estimate && (
                        <Chip 
                          label={`~$${trade.value_estimate}`}
                          size="small"
                          sx={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' }}
                        />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#6b7280' }}>
                        by @{trade.user?.username} • {trade.user?.location || 'Location not specified'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#6b7280' }}>
                        ⭐ {(trade.user?.rating || 0).toFixed(1)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </Box>
        )}

        {trades.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
              No trades found
            </Typography>
            <Typography sx={{ color: '#a1a1aa' }}>
              Try adjusting your search filters or be the first to post a trade!
            </Typography>
          </Box>
        )}
      </Container>
    </motion.div>
  );
}

export default BrowseTrades;