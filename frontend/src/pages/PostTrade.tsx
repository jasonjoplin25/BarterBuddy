import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Box, Typography, Container, TextField, Select, MenuItem, FormControl, InputLabel, Button, Alert, Paper, Chip, IconButton, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { TradeService } from '../services/tradeService';
import { Category, CreateTradePostInput } from '../types';

function PostTrade() {
  const [categories, setCategories] = useState<Category[]>([]);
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const response = await TradeService.getCategories();
    if (response.success && response.data) {
      setCategories(response.data);
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.title.trim() || !formData.description.trim() || !formData.category_id) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await TradeService.createTradeWithFiles(formData, selectedImages, selectedVideo);
      if (response.success) {
        setSuccess('Trade posted successfully!');
        setTimeout(() => {
          navigate('/browse');
        }, 2000);
      } else {
        setError(response.message || 'Failed to post trade');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    const currentImages = selectedImages.length;
    const maxImages = 15;
    
    if (currentImages + fileArray.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed. You can add ${maxImages - currentImages} more.`);
      return;
    }

    // Validate file types and sizes
    const validFiles: File[] = [];
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    
    fileArray.forEach(file => {
      if (!validTypes.includes(file.type)) {
        setError(`Invalid file type: ${file.name}. Only JPG, PNG, GIF, and WebP images are allowed.`);
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError(`File too large: ${file.name}. Maximum size is 50MB.`);
        return;
      }
      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      setSelectedImages(prev => [...prev, ...validFiles]);
      
      // Create preview URLs
      validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setImagePreview(prev => [...prev, e.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'video/mp4') {
      setError('Only MP4 videos are allowed.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('Video too large. Maximum size is 50MB.');
      return;
    }

    setSelectedVideo(file);
    
    // Create video preview
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setVideoPreview(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreview(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = () => {
    setSelectedVideo(null);
    setVideoPreview(null);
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
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" className="shimmer-text">
            Post a Trade 📝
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

        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: 3,
          padding: 4,
          border: '1px solid rgba(139, 92, 246, 0.2)',
        }}>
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

          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Trade Type Selection */}
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleInputChange('trade_type', 'offer')}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: `2px solid ${formData.trade_type === 'offer' ? '#22c55e' : 'rgba(139, 92, 246, 0.3)'}`,
                    background: formData.trade_type === 'offer' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(15, 15, 35, 0.5)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Typography variant="h6" sx={{ color: formData.trade_type === 'offer' ? '#22c55e' : '#8b5cf6' }}>
                    📤 I'm Offering
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                    I have something to trade
                  </Typography>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleInputChange('trade_type', 'request')}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: `2px solid ${formData.trade_type === 'request' ? '#ef4444' : 'rgba(139, 92, 246, 0.3)'}`,
                    background: formData.trade_type === 'request' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 15, 35, 0.5)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Typography variant="h6" sx={{ color: formData.trade_type === 'request' ? '#ef4444' : '#8b5cf6' }}>
                    📥 I'm Seeking
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                    I need something specific
                  </Typography>
                </motion.div>
              </Box>

              {/* Item Type Selection */}
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleInputChange('item_type', 'good')}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: `2px solid ${formData.item_type === 'good' ? '#6366f1' : 'rgba(139, 92, 246, 0.3)'}`,
                    background: formData.item_type === 'good' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(15, 15, 35, 0.5)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Typography variant="h6" sx={{ color: formData.item_type === 'good' ? '#6366f1' : '#8b5cf6' }}>
                    📦 Physical Good
                  </Typography>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleInputChange('item_type', 'service')}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: `2px solid ${formData.item_type === 'service' ? '#8b5cf6' : 'rgba(139, 92, 246, 0.3)'}`,
                    background: formData.item_type === 'service' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(15, 15, 35, 0.5)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Typography variant="h6" sx={{ color: formData.item_type === 'service' ? '#8b5cf6' : '#8b5cf6' }}>
                    ⚡ Service/Skill
                  </Typography>
                </motion.div>
              </Box>

              {/* Title */}
              <TextField
                label="Title *"
                variant="outlined"
                fullWidth
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="What are you offering/seeking?"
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

              {/* Description */}
              <TextField
                label="Description *"
                variant="outlined"
                fullWidth
                multiline
                rows={4}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Provide details about what you're offering or looking for..."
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

              {/* Category and Value */}
              <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: '#8b5cf6' }}>Category *</InputLabel>
                  <Select
                    value={formData.category_id}
                    onChange={(e) => handleInputChange('category_id', e.target.value)}
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                    }}
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.icon} {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Estimated Value ($)"
                  variant="outlined"
                  type="number"
                  value={formData.value_estimate || ''}
                  onChange={(e) => handleInputChange('value_estimate', e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Optional"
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

              {/* Location */}
              <TextField
                label="Location"
                variant="outlined"
                fullWidth
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Where are you located?"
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

              {/* Tags */}
              <Box>
                <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
                  Tags
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                  {formData.tags?.map((tag) => (
                    <Chip
                      key={tag}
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
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add a tag..."
                    size="small"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    sx={{
                      flexGrow: 1,
                      '& .MuiOutlinedInput-root': {
                        color: 'white',
                        '& fieldset': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                        '&:hover fieldset': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                        '&.Mui-focused fieldset': { borderColor: '#8b5cf6' },
                      }
                    }}
                  />
                  <Button
                    onClick={handleAddTag}
                    variant="outlined"
                    sx={{
                      color: '#8b5cf6',
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                    }}
                  >
                    Add
                  </Button>
                </Box>
              </Box>

              {/* File Upload Section */}
              <Box>
                <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                  📸 Images & Video
                </Typography>
                <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 3 }}>
                  Upload up to 15 images and 1 MP4 video to showcase your item
                </Typography>

                {/* Image Upload */}
                <Box sx={{ mb: 3 }}>
                  <input
                    type="file"
                    id="image-upload"
                    multiple
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    htmlFor="image-upload"
                    sx={{
                      color: '#8b5cf6',
                      borderColor: 'rgba(139, 92, 246, 0.5)',
                      '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                    }}
                  >
                    📷 Add Images ({selectedImages.length}/15)
                  </Button>
                </Box>

                {/* Image Previews */}
                {imagePreview.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 1 }}>
                      Selected Images:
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
                        <Box key={index} sx={{ position: 'relative' }}>
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            style={{
                              width: '100%',
                              height: '100px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid rgba(139, 92, 246, 0.3)'
                            }}
                          />
                          <IconButton
                            size="small"
                            onClick={() => removeImage(index)}
                            sx={{
                              position: 'absolute',
                              top: 4,
                              right: 4,
                              backgroundColor: 'rgba(239, 68, 68, 0.8)',
                              color: 'white',
                              '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.9)' }
                            }}
                          >
                            ❌
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Video Upload */}
                <Box sx={{ mb: 3 }}>
                  <input
                    type="file"
                    id="video-upload"
                    accept="video/mp4"
                    onChange={handleVideoUpload}
                    style={{ display: 'none' }}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    htmlFor="video-upload"
                    disabled={!!selectedVideo}
                    sx={{
                      color: selectedVideo ? '#6b7280' : '#8b5cf6',
                      borderColor: selectedVideo ? 'rgba(107, 114, 128, 0.5)' : 'rgba(139, 92, 246, 0.5)',
                      '&:hover': !selectedVideo ? { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' } : {}
                    }}
                  >
                    🎥 {selectedVideo ? 'Video Added' : 'Add Video (MP4 only)'}
                  </Button>
                </Box>

                {/* Video Preview */}
                {videoPreview && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 1 }}>
                      Selected Video:
                    </Typography>
                    <Box sx={{ position: 'relative', display: 'inline-block' }}>
                      <video
                        src={videoPreview}
                        controls
                        style={{
                          maxWidth: '300px',
                          height: '200px',
                          borderRadius: '8px',
                          border: '1px solid rgba(139, 92, 246, 0.3)'
                        }}
                      />
                      <IconButton
                        size="small"
                        onClick={removeVideo}
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          backgroundColor: 'rgba(239, 68, 68, 0.8)',
                          color: 'white',
                          '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.9)' }
                        }}
                      >
                        ❌
                      </IconButton>
                    </Box>
                  </Box>
                )}
              </Box>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="gradient-button"
                style={{
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  fontSize: '1.1rem',
                  borderRadius: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 600,
                  opacity: loading ? 0.7 : 1,
                  marginTop: '1rem',
                }}
              >
                {loading ? 'Posting...' : 'Post Trade'}
              </motion.button>
            </Box>
          </form>
        </Paper>
      </Container>
    </motion.div>
  );
}

export default PostTrade;