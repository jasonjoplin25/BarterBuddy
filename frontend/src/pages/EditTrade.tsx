import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Box, 
  Typography, 
  Container, 
  TextField, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Button, 
  Alert, 
  Paper, 
  Chip, 
  IconButton 
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { TradeService } from '../services/tradeService';
import { Category, CreateTradePostInput, TradePost } from '../types';
import DeleteIcon from '@mui/icons-material/Delete';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import VideoFileIcon from '@mui/icons-material/VideoFile';

function EditTrade() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [originalTrade, setOriginalTrade] = useState<TradePost | null>(null);
  const [formData, setFormData] = useState<CreateTradePostInput>({
    title: '',
    description: '',
    category_id: 0,
    trade_type: 'offer',
    item_type: 'good',
    value_estimate: undefined,
    location: '',
    tags: [],
  });
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [existingVideo, setExistingVideo] = useState<string | null>(null);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [videoToDelete, setVideoToDelete] = useState<boolean>(false);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    fetchCategories();
    if (id) {
      fetchTradeData();
    }
  }, [id]);

  const fetchCategories = async () => {
    const response = await TradeService.getCategories();
    if (response.success && response.data) {
      setCategories(response.data);
    }
  };

  const fetchTradeData = async () => {
    if (!id) return;
    
    setLoading(true);
    const response = await TradeService.getTrade(parseInt(id));
    if (response.success && response.data) {
      const trade = response.data;
      setOriginalTrade(trade);
      setFormData({
        title: trade.title,
        description: trade.description,
        category_id: trade.category_id,
        trade_type: trade.trade_type,
        item_type: trade.item_type,
        value_estimate: trade.value_estimate,
        location: trade.location || '',
        tags: trade.tags || [],
      });
      setExistingImages(trade.images || []);
      setExistingVideo(trade.video_url || null);
    } else {
      setError('Failed to load trade data');
    }
    setLoading(false);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const totalImages = existingImages.length - imagesToDelete.length + selectedImages.length + files.length;
    
    if (totalImages > 15) {
      setError('Maximum 15 images allowed per trade');
      return;
    }

    files.forEach(file => {
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed');
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setError('File too large. Maximum size is 50MB per file.');
        return;
      }
    });

    setSelectedImages(prev => [...prev, ...files]);
    
    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImagePreview(prev => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'video/mp4') {
      setError('Only MP4 video files are allowed');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('File too large. Maximum size is 100MB per file.');
      return;
    }

    setSelectedVideo(file);
    
    // Create preview
    const url = URL.createObjectURL(file);
    setVideoPreview(url);
    setVideoToDelete(false);
    setError('');
  };

  const handleRemoveSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (imageUrl: string) => {
    setImagesToDelete(prev => [...prev, imageUrl]);
  };

  const handleRestoreExistingImage = (imageUrl: string) => {
    setImagesToDelete(prev => prev.filter(img => img !== imageUrl));
  };

  const handleRemoveSelectedVideo = () => {
    setSelectedVideo(null);
    setVideoPreview(null);
  };

  const handleRemoveExistingVideo = () => {
    setVideoToDelete(true);
  };

  const handleRestoreExistingVideo = () => {
    setVideoToDelete(false);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || formData.category_id === 0) {
      setError('Please fill in all required fields');
      return;
    }

    if (!id) {
      setError('Trade ID not found');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Use the new file upload method
      const remainingImages = existingImages.filter(img => !imagesToDelete.includes(img));
      
      const response = await TradeService.updateTradeWithFiles(
        parseInt(id),
        formData,
        selectedImages,
        selectedVideo,
        remainingImages,
        videoToDelete
      );

      if (response.success) {
        setSuccess('Trade updated successfully!');
        setTimeout(() => {
          navigate('/profile?tab=1'); // Navigate to My Trades tab
        }, 2000);
      } else {
        setError(response.message || 'Failed to update trade');
      }
    } catch (error) {
      console.error('Update error:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !originalTrade) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography sx={{ color: 'white', textAlign: 'center' }}>
          Loading trade data...
        </Typography>
      </Container>
    );
  }

  if (!originalTrade && !loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          Trade not found or you don't have permission to edit it.
        </Alert>
        <Button onClick={() => navigate('/profile')} variant="contained">
          Back to Profile
        </Button>
      </Container>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
          p: 4
        }}>
          <Typography variant="h4" sx={{ color: '#8b5cf6', mb: 3, fontWeight: 'bold' }}>
            ✏️ Edit Trade
          </Typography>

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

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Basic Information */}
            <TextField
              label="Trade Title"
              fullWidth
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
              sx={{
                '& .MuiInputLabel-root': { color: '#8b5cf6' },
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&:hover fieldset': { borderColor: '#8b5cf6' },
                }
              }}
            />

            <TextField
              label="Description"
              multiline
              rows={4}
              fullWidth
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
              sx={{
                '& .MuiInputLabel-root': { color: '#8b5cf6' },
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&:hover fieldset': { borderColor: '#8b5cf6' },
                }
              }}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#8b5cf6' }}>Category</InputLabel>
                <Select
                  value={formData.category_id}
                  onChange={(e) => handleInputChange('category_id', e.target.value)}
                  label="Category"
                  required
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' }
                  }}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#8b5cf6' }}>Trade Type</InputLabel>
                <Select
                  value={formData.trade_type}
                  onChange={(e) => handleInputChange('trade_type', e.target.value)}
                  label="Trade Type"
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' }
                  }}
                >
                  <MenuItem value="offer">Offering</MenuItem>
                  <MenuItem value="request">Requesting</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: '#8b5cf6' }}>Item Type</InputLabel>
                <Select
                  value={formData.item_type}
                  onChange={(e) => handleInputChange('item_type', e.target.value)}
                  label="Item Type"
                  sx={{
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' }
                  }}
                >
                  <MenuItem value="good">Good/Item</MenuItem>
                  <MenuItem value="service">Service</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                label="Estimated Value ($)"
                type="number"
                fullWidth
                value={formData.value_estimate || ''}
                onChange={(e) => handleInputChange('value_estimate', e.target.value ? Number(e.target.value) : undefined)}
                sx={{
                  '& .MuiInputLabel-root': { color: '#8b5cf6' },
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                    '&:hover fieldset': { borderColor: '#8b5cf6' },
                  }
                }}
              />
            </Box>

            <TextField
              label="Location"
              fullWidth
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              sx={{
                '& .MuiInputLabel-root': { color: '#8b5cf6' },
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&:hover fieldset': { borderColor: '#8b5cf6' },
                }
              }}
            />

            {/* Tags */}
            <Box>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                Tags
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                {formData.tags?.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    onDelete={() => handleRemoveTag(tag)}
                    sx={{
                      backgroundColor: 'rgba(139, 92, 246, 0.2)',
                      color: '#8b5cf6',
                      '& .MuiChip-deleteIcon': { color: '#8b5cf6' }
                    }}
                  />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Add Tag"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                  sx={{
                    flexGrow: 1,
                    '& .MuiInputLabel-root': { color: '#8b5cf6' },
                    '& .MuiOutlinedInput-root': {
                      color: 'white',
                      '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                      '&:hover fieldset': { borderColor: '#8b5cf6' },
                    }
                  }}
                />
                <Button
                  onClick={handleAddTag}
                  variant="outlined"
                  sx={{
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    color: '#8b5cf6',
                    '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                  }}
                >
                  Add
                </Button>
              </Box>
            </Box>

            {/* File Management */}
            <Box>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                Images & Video
              </Typography>
              
              {/* Existing Images */}
              {existingImages.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                    Current Images
                  </Typography>
                  <Box sx={{ 
                    display: 'grid', 
                    gridTemplateColumns: { 
                      xs: 'repeat(2, 1fr)', 
                      sm: 'repeat(3, 1fr)', 
                      md: 'repeat(4, 1fr)' 
                    }, 
                    gap: 1 
                  }}>
                    {existingImages.map((imageUrl, index) => (
                      <Box
                        key={index}
                        sx={{
                          position: 'relative',
                          aspectRatio: '1',
                          opacity: imagesToDelete.includes(imageUrl) ? 0.5 : 1,
                          filter: imagesToDelete.includes(imageUrl) ? 'grayscale(100%)' : 'none'
                        }}
                      >
                        <img
                          src={`http://localhost:3001${imageUrl}`}
                          alt={`Trade image ${index + 1}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                        <IconButton
                          onClick={() => imagesToDelete.includes(imageUrl) 
                            ? handleRestoreExistingImage(imageUrl)
                            : handleRemoveExistingImage(imageUrl)
                          }
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            backgroundColor: imagesToDelete.includes(imageUrl) ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)',
                            color: 'white',
                            width: 28,
                            height: 28,
                            '&:hover': {
                              backgroundColor: imagesToDelete.includes(imageUrl) ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'
                            }
                          }}
                        >
                          {imagesToDelete.includes(imageUrl) ? '+' : '×'}
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}

              {/* New Images Preview */}
              {selectedImages.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                    New Images to Add
                  </Typography>
                  <Box sx={{ 
                    display: 'grid', 
                    gridTemplateColumns: { 
                      xs: 'repeat(2, 1fr)', 
                      sm: 'repeat(3, 1fr)', 
                      md: 'repeat(4, 1fr)' 
                    }, 
                    gap: 1 
                  }}>
                    {imagePreview.map((preview, index) => (
                      <Box key={index} sx={{ position: 'relative', aspectRatio: '1' }}>
                        <img
                          src={preview}
                          alt={`New image ${index + 1}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                        <IconButton
                          onClick={() => handleRemoveSelectedImage(index)}
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            color: 'white',
                            width: 28,
                            height: 28,
                            '&:hover': { backgroundColor: 'rgba(239, 68, 68, 1)' }
                          }}
                        >
                          ×
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}

              {/* Current Video */}
              {existingVideo && !videoToDelete && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                    Current Video
                  </Typography>
                  <Box sx={{ position: 'relative', maxWidth: 300 }}>
                    <video
                      src={`http://localhost:3001${existingVideo}`}
                      controls
                      style={{
                        width: '100%',
                        height: 'auto',
                        borderRadius: '8px'
                      }}
                    />
                    <IconButton
                      onClick={handleRemoveExistingVideo}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        color: 'white',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: 'rgba(239, 68, 68, 1)' }
                      }}
                    >
                      ×
                    </IconButton>
                  </Box>
                </Box>
              )}

              {/* Video to be deleted */}
              {videoToDelete && existingVideo && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: '#ef4444', mb: 2 }}>
                    Video marked for removal
                  </Typography>
                  <Box sx={{ position: 'relative', maxWidth: 300, opacity: 0.5, filter: 'grayscale(100%)' }}>
                    <video
                      src={`http://localhost:3001${existingVideo}`}
                      controls
                      style={{
                        width: '100%',
                        height: 'auto',
                        borderRadius: '8px'
                      }}
                    />
                    <IconButton
                      onClick={handleRestoreExistingVideo}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        backgroundColor: 'rgba(34, 197, 94, 0.8)',
                        color: 'white',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: 'rgba(34, 197, 94, 1)' }
                      }}
                    >
                      +
                    </IconButton>
                  </Box>
                </Box>
              )}

              {/* New Video Preview */}
              {selectedVideo && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                    New Video to Add
                  </Typography>
                  <Box sx={{ position: 'relative', maxWidth: 300 }}>
                    <video
                      src={videoPreview || undefined}
                      controls
                      style={{
                        width: '100%',
                        height: 'auto',
                        borderRadius: '8px'
                      }}
                    />
                    <IconButton
                      onClick={handleRemoveSelectedVideo}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        color: 'white',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: 'rgba(239, 68, 68, 1)' }
                      }}
                    >
                      ×
                    </IconButton>
                  </Box>
                </Box>
              )}

              {/* Upload Controls */}
              <Box sx={{ display: 'flex', gap: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="image-upload"
                  type="file"
                  multiple
                  onChange={handleImageUpload}
                />
                <label htmlFor="image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<AddPhotoAlternateIcon />}
                    sx={{
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      color: '#8b5cf6',
                      '&:hover': {
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)'
                      }
                    }}
                  >
                    Add Images
                  </Button>
                </label>

                <input
                  accept="video/mp4"
                  style={{ display: 'none' }}
                  id="video-upload"
                  type="file"
                  onChange={handleVideoUpload}
                />
                <label htmlFor="video-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<VideoFileIcon />}
                    disabled={Boolean(selectedVideo !== null || (existingVideo && !videoToDelete))}
                    sx={{
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      color: '#8b5cf6',
                      '&:hover': {
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)'
                      },
                      '&.Mui-disabled': {
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                        color: 'rgba(139, 92, 246, 0.5)'
                      }
                    }}
                  >
                    {selectedVideo || (existingVideo && !videoToDelete) ? 'Video Selected' : 'Add Video'}
                  </Button>
                </label>
              </Box>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/profile')}
                sx={{
                  borderColor: 'rgba(139, 92, 246, 0.5)',
                  color: '#8b5cf6',
                  '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={loading}
                sx={{
                  background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                  '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' }
                }}
              >
                {loading ? 'Updating...' : 'Update Trade'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </motion.div>
  );
}

export default EditTrade;