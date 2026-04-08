import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  TextField, 
  Button, 
  Avatar, 
  Tabs,
  Tab,
  Card,
  CardContent,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemText,
  Rating,
  Divider,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Switch,
  FormControlLabel,
  IconButton,
  Tooltip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TradeService } from '../services/tradeService';
import { UserService, UpdateProfileInput, UserSettings } from '../services/userService';
import { RatingService, Rating as UserRating } from '../services/ratingService';
import { VerificationService, VerificationRequest, CreateVerificationRequestInput } from '../services/verificationService';
import { TradePost } from '../types';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import UploadIcon from '@mui/icons-material/Upload';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function Profile() {
  const [tabValue, setTabValue] = useState(0);
  const [myTrades, setMyTrades] = useState<TradePost[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [showPrivacyDialog, setShowPrivacyDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showDeleteTradeDialog, setShowDeleteTradeDialog] = useState(false);
  const [tradeToDelete, setTradeToDelete] = useState<number | null>(null);
  const [selectedProfileImage, setSelectedProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  
  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    email_messages: true,
    email_trades: true,
    push_notifications: false,
    weekly_recommendations: true
  });

  // Privacy settings state
  const [privacySettings, setPrivacySettings] = useState({
    public_profile: true,
    show_location: true,
    allow_messages: true,
    show_online_status: false
  });
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    bio: '',
    location: '',
    phone: ''
  });

  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
        email: user.email || '',
        bio: user.bio || '',
        location: user.location || '',
        phone: user.phone || ''
      });
      // Load user settings and reviews
      loadUserSettings();
      fetchReviews();
      fetchVerificationRequest();
    }
    fetchMyTrades();
  }, [user]);

  const fetchMyTrades = async () => {
    setLoading(true);
    const response = await TradeService.getMyTrades();
    if (response.success && response.data) {
      setMyTrades(response.data);
    }
    setLoading(false);
  };

  const fetchReviews = async () => {
    if (!user?.id) return;
    
    try {
      const response = await RatingService.getUserRatings(user.id);
      if (response.success && response.data) {
        setReviews(response.data);
      } else {
        console.error('Failed to load reviews:', response.message);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const fetchVerificationRequest = async () => {
    if (!user?.id) return;
    
    try {
      const response = await VerificationService.getMyVerificationRequest();
      if (response.success) {
        setVerificationRequest(response.data || null);
      } else {
        console.error('Failed to load verification request:', response.message);
      }
    } catch (error) {
      console.error('Error loading verification request:', error);
    }
  };

  const loadUserSettings = async () => {
    try {
      const response = await UserService.getUserSettings();
      if (response.success && response.data) {
        setNotificationSettings(response.data.notifications || {
          email_messages: true,
          email_trades: true,
          push_notifications: false,
          weekly_recommendations: true
        });
        setPrivacySettings(response.data.privacy || {
          public_profile: true,
          show_location: true,
          allow_messages: true,
          show_online_status: false
        });
      }
    } catch (error) {
      console.error('Failed to load user settings:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
    setSuccess('');
    setError('');
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const updateData: UpdateProfileInput = {};
      
      // Only include fields that have changed from the original user data
      if (profileData.first_name !== user?.first_name) updateData.first_name = profileData.first_name;
      if (profileData.last_name !== user?.last_name) updateData.last_name = profileData.last_name;
      if (profileData.username !== user?.username) updateData.username = profileData.username;
      if (profileData.bio !== user?.bio) updateData.bio = profileData.bio;
      if (profileData.location !== user?.location) updateData.location = profileData.location;
      if (profileData.phone !== user?.phone) updateData.phone = profileData.phone;

      // Check if there are any changes
      if (Object.keys(updateData).length === 0) {
        setError('No changes to save');
        setLoading(false);
        return;
      }

      const response = await UserService.updateProfile(updateData);
      
      if (response.success && response.data) {
        setSuccess('Profile updated successfully!');
        // Update the auth context with new user data
        await refreshUser();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to update profile');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTrade = (tradeId: number) => {
    navigate(`/edit-trade/${tradeId}`);
  };

  const handleDeleteTradeClick = (tradeId: number) => {
    setTradeToDelete(tradeId);
    setShowDeleteTradeDialog(true);
  };

  const confirmDeleteTrade = async () => {
    if (!tradeToDelete) return;

    setLoading(true);
    const response = await TradeService.deleteTrade(tradeToDelete);
    if (response.success) {
      setMyTrades(prev => prev.filter(trade => trade.id !== tradeToDelete));
      setSuccess('Trade deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(response.message || 'Failed to delete trade');
      setTimeout(() => setError(''), 3000);
    }
    setShowDeleteTradeDialog(false);
    setTradeToDelete(null);
    setLoading(false);
  };

  const cancelDeleteTrade = () => {
    setShowDeleteTradeDialog(false);
    setTradeToDelete(null);
  };

  const [reviews, setReviews] = useState<UserRating[]>([]);
  const [verificationRequest, setVerificationRequest] = useState<VerificationRequest | null>(null);
  const [verificationLoading, setVerificationLoading] = useState(false);

  const handleProfileImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, GIF, and WebP images are allowed.');
      return;
    }

    // Validate file size (max 10MB for profile pictures)
    if (file.size > 10 * 1024 * 1024) {
      setError('File too large. Maximum size is 10MB.');
      return;
    }

    setSelectedProfileImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setProfileImagePreview(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const uploadProfilePicture = async () => {
    if (!selectedProfileImage) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await UserService.uploadProfilePicture(selectedProfileImage);
      
      if (response.success && response.data) {
        setSuccess('Profile picture updated successfully!');
        await refreshUser();
        setSelectedProfileImage(null);
        setProfileImagePreview(null);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to upload profile picture');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleConfigureNotifications = () => {
    setShowNotificationDialog(true);
  };

  const handlePrivacySettings = () => {
    setShowPrivacyDialog(true);
  };

  const handleDeleteAccount = () => {
    setShowDeleteDialog(true);
  };

  const saveNotificationSettings = async () => {
    try {
      setLoading(true);
      const response = await UserService.updateUserSettings({
        notifications: notificationSettings
      });
      
      if (response.success) {
        setShowNotificationDialog(false);
        setSuccess('Notification settings saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to save notification settings');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('Failed to save notification settings');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const savePrivacySettings = async () => {
    try {
      setLoading(true);
      const response = await UserService.updateUserSettings({
        privacy: privacySettings
      });
      
      if (response.success) {
        setShowPrivacyDialog(false);
        setSuccess('Privacy settings saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to save privacy settings');
        setTimeout(() => setError(''), 3000);
      }
    } catch (error) {
      setError('Failed to save privacy settings');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteAccount = async () => {
    try {
      setLoading(true);
      // This would be a real API call to delete the account
      console.log('Deleting account...');
      // For now, just close dialog and show message
      setShowDeleteDialog(false);
      setError('Account deletion is not yet implemented');
      setTimeout(() => setError(''), 3000);
    } catch (error) {
      setError('Failed to delete account');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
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
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" className="shimmer-text">
            Profile 👤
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

        {/* Profile Header */}
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
          p: 3,
          mb: 3
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar 
                src={profileImagePreview || (user?.profile_image_url ? `http://localhost:3001${user.profile_image_url}` : undefined)}
                sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: '#8b5cf6',
                  fontSize: '2rem'
                }}
              >
                {!user?.profile_image_url && !profileImagePreview && `${user?.first_name?.[0]}${user?.last_name?.[0]}`}
              </Avatar>
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="profile-picture-upload"
                type="file"
                onChange={handleProfileImageUpload}
              />
              <label htmlFor="profile-picture-upload">
                <Tooltip title="Upload Profile Picture">
                  <IconButton
                    component="span"
                    sx={{
                      position: 'absolute',
                      bottom: -5,
                      right: -5,
                      backgroundColor: '#8b5cf6',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#7c3aed'
                      },
                      width: 28,
                      height: 28
                    }}
                  >
                    <PhotoCameraIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </label>
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h4" sx={{ color: 'white', mb: 1 }}>
                {user?.first_name} {user?.last_name}
              </Typography>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                @{user?.username}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Rating value={Number(user?.rating) || 0} precision={0.1} readOnly />
                <Typography sx={{ color: '#a1a1aa' }}>
                  {(Number(user?.rating) || 0).toFixed(1)} ({user?.total_ratings || 0} reviews)
                </Typography>
                <Chip 
                  label={user?.is_verified ? "✅ Verified" : "⚠️ Unverified"} 
                  size="small" 
                  sx={{ 
                    backgroundColor: user?.is_verified ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)', 
                    color: user?.is_verified ? '#22c55e' : '#f59e0b' 
                  }} 
                />
              </Box>
              <Typography sx={{ color: '#a1a1aa' }}>
                📍 {user?.location || 'Location not set'} • Member since {formatDate(user?.created_at || '')}
              </Typography>
            </Box>
          </Box>
        </Paper>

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

        {/* Profile Picture Upload Button */}
        {selectedProfileImage && (
          <Paper sx={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: 3,
            p: 3,
            mb: 3
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar
                src={profileImagePreview || undefined}
                sx={{ width: 60, height: 60 }}
              />
              <Box sx={{ flexGrow: 1 }}>
                <Typography sx={{ color: 'white', mb: 1 }}>
                  New profile picture selected
                </Typography>
                <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                  {selectedProfileImage.name}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                onClick={uploadProfilePicture}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <UploadIcon />}
                sx={{
                  backgroundColor: '#8b5cf6',
                  '&:hover': { backgroundColor: '#7c3aed' }
                }}
              >
                {loading ? 'Uploading...' : 'Upload Profile Picture'}
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedProfileImage(null);
                  setProfileImagePreview(null);
                }}
                sx={{
                  borderColor: 'rgba(139, 92, 246, 0.5)',
                  color: '#8b5cf6',
                  '&:hover': { 
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)'
                  }
                }}
              >
                Cancel
              </Button>
            </Box>
          </Paper>
        )}

        {/* Tabs */}
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
        }}>
          <Box sx={{ borderBottom: 1, borderColor: 'rgba(139, 92, 246, 0.2)' }}>
            <Tabs 
              value={tabValue} 
              onChange={(e, newValue) => setTabValue(newValue)}
              sx={{
                '& .MuiTab-root': { color: '#a1a1aa' },
                '& .Mui-selected': { color: '#8b5cf6' },
                '& .MuiTabs-indicator': { backgroundColor: '#8b5cf6' }
              }}
            >
              <Tab label="Edit Profile" />
              <Tab label="My Trades" />
              <Tab label="Reviews" />
              <Tab label="Verification" />
              <Tab label="Settings" />
            </Tabs>
          </Box>

          {/* Edit Profile Tab */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 3 }}>
                Edit Profile Information
              </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3 }}>
                <TextField
                  label="First Name"
                  value={profileData.first_name}
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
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

                <TextField
                  label="Last Name"
                  value={profileData.last_name}
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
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

                <TextField
                  label="Username"
                  value={profileData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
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

                <TextField
                  label="Email"
                  value={profileData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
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

                <TextField
                  label="Location"
                  value={profileData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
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

                <TextField
                  label="Phone"
                  value={profileData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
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
              </Box>

              <TextField
                label="Bio"
                multiline
                rows={4}
                fullWidth
                value={profileData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell other traders about yourself..."
                sx={{
                  mt: 3,
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                    '&:hover fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#8b5cf6' },
                  },
                  '& .MuiInputLabel-root': { color: '#8b5cf6' }
                }}
              />

              <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  onClick={handleUpdateProfile}
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                    '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' },
                    '&:disabled': { opacity: 0.6 }
                  }}
                >
                  {loading ? <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} /> : null}
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outlined"
                  sx={{
                    color: '#8b5cf6',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* My Trades Tab */}
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ color: '#8b5cf6' }}>
                  My Trade Listings ({myTrades.length})
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate('/post-trade')}
                  sx={{
                    background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                    '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' }
                  }}
                >
                  + New Trade
                </Button>
              </Box>

              {myTrades.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                    No trades posted yet
                  </Typography>
                  <Typography sx={{ color: '#a1a1aa', mb: 3 }}>
                    Start by posting your first trade to connect with other traders
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/post-trade')}
                    sx={{
                      background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                      '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' }
                    }}
                  >
                    Post Your First Trade
                  </Button>
                </Box>
              ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 2 }}>
                  {myTrades.map((trade) => (
                    <Card key={trade.id} sx={{
                      background: 'rgba(15, 15, 35, 0.5)',
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                    }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                          <Typography variant="h6" sx={{ color: 'white' }}>
                            {trade.title}
                          </Typography>
                          <Chip
                            label={trade.trade_type === 'offer' ? 'Offering' : 'Seeking'}
                            size="small"
                            sx={{
                              backgroundColor: trade.trade_type === 'offer' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                              color: trade.trade_type === 'offer' ? '#22c55e' : '#ef4444'
                            }}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                          {trade.description.substring(0, 100)}...
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                          <Chip 
                            label={trade.category?.name}
                            size="small"
                            sx={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}
                          />
                          <Chip 
                            label={trade.item_type}
                            size="small"
                            sx={{ backgroundColor: 'rgba(99, 102, 241, 0.2)', color: '#6366f1' }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleEditTrade(trade.id)}
                            sx={{
                              color: '#8b5cf6',
                              borderColor: 'rgba(139, 92, 246, 0.5)',
                              '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleDeleteTradeClick(trade.id)}
                            sx={{
                              color: '#ef4444',
                              borderColor: 'rgba(239, 68, 68, 0.5)',
                              '&:hover': { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }
                            }}
                          >
                            Delete
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              )}
            </Box>
          </TabPanel>

          {/* Reviews Tab */}
          <TabPanel value={tabValue} index={2}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 3 }}>
                Reviews & Ratings
              </Typography>
              
              {reviews.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                    No reviews yet
                  </Typography>
                  <Typography sx={{ color: '#a1a1aa' }}>
                    Complete trades to start receiving reviews from other traders
                  </Typography>
                </Box>
              ) : (
                <List>
                  {reviews.map((review, index) => (
                    <Box key={review.id}>
                      <ListItem sx={{ px: 0 }}>
                        <Box sx={{ width: '100%' }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar 
                                src={review.rater?.profile_image_url ? `http://localhost:3001${review.rater.profile_image_url}` : undefined}
                                sx={{ width: 32, height: 32, bgcolor: '#8b5cf6' }}
                              >
                                {!review.rater?.profile_image_url && `${review.rater?.first_name?.[0]}${review.rater?.last_name?.[0]}`}
                              </Avatar>
                              <Typography variant="subtitle1" sx={{ color: 'white' }}>
                                {review.rater?.first_name} {review.rater?.last_name}
                              </Typography>
                            </Box>
                            <Typography variant="caption" sx={{ color: '#a1a1aa' }}>
                              {formatDate(review.created_at)}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Rating value={review.rating} size="small" readOnly />
                            {review.trade_request?.trade_title && (
                              <Chip 
                                label={review.trade_request.trade_title} 
                                size="small" 
                                sx={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' }}
                              />
                            )}
                          </Box>
                          
                          {review.comment && (
                            <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                              "{review.comment}"
                            </Typography>
                          )}
                        </Box>
                      </ListItem>
                      {index < reviews.length - 1 && <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)' }} />}
                    </Box>
                  ))}
                </List>
              )}
            </Box>
          </TabPanel>

          {/* Verification Tab */}
          <TabPanel value={tabValue} index={3}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 3 }}>
                Account Verification
              </Typography>
              
              {!user?.is_verified ? (
                <Box>
                  <Alert severity="warning" sx={{ mb: 3, backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                    Your account is not verified. Complete verification to gain trust from other traders and access premium features.
                  </Alert>

                  {!verificationRequest ? (
                    <Box sx={{ 
                      p: 3, 
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: 2,
                      background: 'rgba(15, 15, 35, 0.3)'
                    }}>
                      <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                        🛡️ Start Verification Process
                      </Typography>
                      <Typography sx={{ color: '#a1a1aa', mb: 3 }}>
                        Verify your account by submitting required documents. This helps build trust in the Barter Buddy community.
                      </Typography>
                      
                      <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                        Required Documents:
                      </Typography>
                      <Box sx={{ mb: 3 }}>
                        <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem', mb: 1 }}>
                          • Government-issued ID (passport, driver's license, or national ID)
                        </Typography>
                        <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem', mb: 1 }}>
                          • Proof of address (utility bill, bank statement, or lease agreement)
                        </Typography>
                        <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem', mb: 1 }}>
                          • Phone number verification
                        </Typography>
                      </Box>

                      <Button
                        variant="contained"
                        onClick={() => navigate('/verify-account')}
                        sx={{
                          background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                          '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' }
                        }}
                      >
                        Start Verification
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ 
                      p: 3, 
                      border: '1px solid rgba(139, 92, 246, 0.2)',
                      borderRadius: 2,
                      background: 'rgba(15, 15, 35, 0.3)'
                    }}>
                      <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                        📋 Verification Status
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Typography sx={{ color: 'white' }}>Status:</Typography>
                        <Chip 
                          label={verificationRequest.status.replace('_', ' ').toUpperCase()}
                          size="small"
                          sx={{ 
                            backgroundColor: 
                              verificationRequest.status === 'approved' ? 'rgba(34, 197, 94, 0.2)' :
                              verificationRequest.status === 'rejected' ? 'rgba(239, 68, 68, 0.2)' :
                              verificationRequest.status === 'under_review' ? 'rgba(59, 130, 246, 0.2)' :
                              'rgba(245, 158, 11, 0.2)',
                            color: 
                              verificationRequest.status === 'approved' ? '#22c55e' :
                              verificationRequest.status === 'rejected' ? '#ef4444' :
                              verificationRequest.status === 'under_review' ? '#3b82f6' :
                              '#f59e0b'
                          }}
                        />
                      </Box>

                      <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem', mb: 2 }}>
                        Submitted: {formatDate(verificationRequest.created_at)}
                      </Typography>

                      {verificationRequest.rejection_reason && (
                        <Alert severity="error" sx={{ mb: 2, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                          <Typography variant="subtitle2" sx={{ color: '#ef4444', mb: 1 }}>
                            Rejection Reason:
                          </Typography>
                          <Typography sx={{ color: '#f87171' }}>
                            {verificationRequest.rejection_reason}
                          </Typography>
                        </Alert>
                      )}

                      {verificationRequest.status === 'pending' && (
                        <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
                          Your verification request is being processed. We'll review your documents within 2-3 business days.
                        </Typography>
                      )}

                      {verificationRequest.status === 'under_review' && (
                        <Typography sx={{ color: '#3b82f6', fontSize: '0.9rem' }}>
                          Your documents are currently under review. We'll update you soon!
                        </Typography>
                      )}
                    </Box>
                  )}
                </Box>
              ) : (
                <Box sx={{ 
                  p: 3, 
                  border: '1px solid rgba(34, 197, 94, 0.2)',
                  borderRadius: 2,
                  background: 'rgba(34, 197, 94, 0.05)'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Typography variant="h6" sx={{ color: '#22c55e' }}>
                      ✅ Account Verified
                    </Typography>
                  </Box>
                  <Typography sx={{ color: '#a1a1aa' }}>
                    Congratulations! Your account has been successfully verified. You now have access to all premium features and increased trust from other traders.
                  </Typography>
                </Box>
              )}
            </Box>
          </TabPanel>

          {/* Settings Tab */}
          <TabPanel value={tabValue} index={4}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 3 }}>
                Account Settings
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ 
                  p: 2, 
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: 2,
                  background: 'rgba(15, 15, 35, 0.3)'
                }}>
                  <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                    🔔 Notifications
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                    Manage how you receive notifications about trades and messages.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={handleConfigureNotifications}
                    sx={{
                      color: '#8b5cf6',
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                    }}
                  >
                    Configure Notifications
                  </Button>
                </Box>

                <Box sx={{ 
                  p: 2, 
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: 2,
                  background: 'rgba(15, 15, 35, 0.3)'
                }}>
                  <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                    🔒 Privacy
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                    Control who can see your profile and contact you.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={handlePrivacySettings}
                    sx={{
                      color: '#8b5cf6',
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                    }}
                  >
                    Privacy Settings
                  </Button>
                </Box>

                <Box sx={{ 
                  p: 2, 
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: 2,
                  background: 'rgba(239, 68, 68, 0.05)'
                }}>
                  <Typography variant="h6" sx={{ color: '#ef4444', mb: 1 }}>
                    ⚠️ Danger Zone
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 2 }}>
                    Permanently delete your account and all associated data.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={handleDeleteAccount}
                    sx={{
                      color: '#ef4444',
                      borderColor: 'rgba(239, 68, 68, 0.5)',
                      '&:hover': { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' }
                    }}
                  >
                    Delete Account
                  </Button>
                </Box>
              </Box>
            </Box>
          </TabPanel>
        </Paper>
      </Container>

      {/* Notification Settings Dialog */}
      <Dialog 
        open={showNotificationDialog} 
        onClose={() => setShowNotificationDialog(false)}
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
          🔔 Notification Settings
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#a1a1aa', mb: 3 }}>
            Manage how you receive notifications about your trades and messages.
          </DialogContentText>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch 
                  checked={notificationSettings.email_messages}
                  onChange={(e) => setNotificationSettings(prev => ({ ...prev, email_messages: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Email notifications for new messages</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={notificationSettings.email_trades}
                  onChange={(e) => setNotificationSettings(prev => ({ ...prev, email_trades: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Email notifications for trade updates</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={notificationSettings.push_notifications}
                  onChange={(e) => setNotificationSettings(prev => ({ ...prev, push_notifications: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Push notifications</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={notificationSettings.weekly_recommendations}
                  onChange={(e) => setNotificationSettings(prev => ({ ...prev, weekly_recommendations: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Weekly trade recommendations</Typography>}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowNotificationDialog(false)} sx={{ color: '#a1a1aa' }}>
            Cancel
          </Button>
          <Button onClick={saveNotificationSettings} disabled={loading} sx={{ color: '#8b5cf6' }}>
            {loading ? <CircularProgress size={20} sx={{ color: '#8b5cf6' }} /> : 'Save Settings'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Privacy Settings Dialog */}
      <Dialog 
        open={showPrivacyDialog} 
        onClose={() => setShowPrivacyDialog(false)}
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
          🔒 Privacy Settings
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#a1a1aa', mb: 3 }}>
            Control who can see your profile and contact you.
          </DialogContentText>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch 
                  checked={privacySettings.public_profile}
                  onChange={(e) => setPrivacySettings(prev => ({ ...prev, public_profile: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Public profile visibility</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={privacySettings.show_location}
                  onChange={(e) => setPrivacySettings(prev => ({ ...prev, show_location: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Show location to other users</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={privacySettings.allow_messages}
                  onChange={(e) => setPrivacySettings(prev => ({ ...prev, allow_messages: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Allow direct messages</Typography>}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={privacySettings.show_online_status}
                  onChange={(e) => setPrivacySettings(prev => ({ ...prev, show_online_status: e.target.checked }))}
                  sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#8b5cf6' } }} 
                />
              }
              label={<Typography sx={{ color: '#e5e7eb' }}>Show online status</Typography>}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPrivacyDialog(false)} sx={{ color: '#a1a1aa' }}>
            Cancel
          </Button>
          <Button onClick={savePrivacySettings} disabled={loading} sx={{ color: '#8b5cf6' }}>
            {loading ? <CircularProgress size={20} sx={{ color: '#8b5cf6' }} /> : 'Save Settings'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog 
        open={showDeleteDialog} 
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{ color: '#ef4444' }}>
          ⚠️ Delete Account
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#a1a1aa' }}>
            Are you sure you want to permanently delete your account? This action cannot be undone and will remove all your trades, messages, and profile data.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)} sx={{ color: '#a1a1aa' }}>
            Cancel
          </Button>
          <Button onClick={confirmDeleteAccount} disabled={loading} sx={{ color: '#ef4444' }}>
            {loading ? <CircularProgress size={20} sx={{ color: '#ef4444' }} /> : 'Delete Account'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Trade Dialog */}
      <Dialog 
        open={showDeleteTradeDialog} 
        onClose={cancelDeleteTrade}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{ color: '#ef4444' }}>
          🗑️ Delete Trade
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#a1a1aa' }}>
            Are you sure you want to delete this trade? This action cannot be undone and will remove the trade from all listings.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelDeleteTrade} sx={{ color: '#a1a1aa' }}>
            Cancel
          </Button>
          <Button onClick={confirmDeleteTrade} disabled={loading} sx={{ color: '#ef4444' }}>
            {loading ? <CircularProgress size={20} sx={{ color: '#ef4444' }} /> : 'Delete Trade'}
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
}

export default Profile;