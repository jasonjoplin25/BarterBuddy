import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Container,
  Paper,
  Card,
  CardContent,
  Chip,
  Button,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  Divider,
  IconButton,
  Tooltip,
  Modal
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Pending as PendingIcon,
  Assignment as AssignmentIcon,
  Fullscreen as FullscreenIcon,
  Close as ModalCloseIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { VerificationService, VerificationRequest } from '../services/verificationService';

function AdminVerification() {
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected' | 'requires_additional_docs'>('approved');
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    // For now, we'll allow any authenticated user to access this page
    // In production, you should check for admin role
    if (!user) {
      navigate('/auth');
      return;
    }
    
    fetchVerificationRequests();
  }, [user, navigate, statusFilter]);

  const fetchVerificationRequests = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await VerificationService.getAllVerificationRequests({
        status: statusFilter || undefined,
        page: 1,
        limit: 50
      });

      if (response.success && response.data) {
        setVerificationRequests(response.data.requests);
      } else {
        setError(response.message || 'Failed to fetch verification requests');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewRequest = (request: VerificationRequest) => {
    setSelectedRequest(request);
    setReviewStatus('approved');
    setRejectionReason('');
    setShowReviewDialog(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedRequest) return;

    if (reviewStatus === 'rejected' && !rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setActionLoading(true);
    setError('');

    try {
      const response = await VerificationService.updateVerificationRequest(
        selectedRequest.id,
        {
          status: reviewStatus,
          rejection_reason: reviewStatus === 'rejected' ? rejectionReason : undefined
        }
      );

      if (response.success) {
        setSuccess(`Verification request ${reviewStatus === 'approved' ? 'approved' : reviewStatus === 'rejected' ? 'rejected' : 'updated'} successfully`);
        setShowReviewDialog(false);
        setSelectedRequest(null);
        fetchVerificationRequests();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.message || 'Failed to update verification request');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setTimeout(() => setError(''), 3000);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return { bg: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' };
      case 'under_review': return { bg: 'rgba(99, 102, 241, 0.2)', color: '#6366f1' };
      case 'approved': return { bg: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' };
      case 'rejected': return { bg: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' };
      case 'requires_additional_docs': return { bg: 'rgba(139, 92, 246, 0.2)', color: '#8b5cf6' };
      default: return { bg: 'rgba(156, 163, 175, 0.2)', color: '#9ca3af' };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openImageModal = (imageUrl: string) => {
    setSelectedImage(`http://localhost:3001${imageUrl}`);
    setShowImageModal(true);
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
            Admin Verification Requests 🛡️
          </Typography>
          <Button
            onClick={() => navigate('/dashboard')}
            variant="outlined"
            sx={{
              color: '#8b5cf6',
              borderColor: 'rgba(139, 92, 246, 0.5)',
              '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
            }}
          >
            Back to Dashboard
          </Button>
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

        {/* Filters */}
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: 2,
          padding: 3,
          mb: 4,
          border: '1px solid rgba(139, 92, 246, 0.2)',
        }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="h6" sx={{ color: '#8b5cf6' }}>
              Filter Requests:
            </Typography>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel sx={{ color: '#8b5cf6' }}>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="under_review">Under Review</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="requires_additional_docs">Needs More Docs</MenuItem>
              </Select>
            </FormControl>
            <Button
              onClick={fetchVerificationRequests}
              disabled={loading}
              sx={{ color: '#8b5cf6' }}
            >
              Refresh
            </Button>
          </Box>
        </Paper>

        {/* Verification Requests */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#8b5cf6' }} />
          </Box>
        ) : verificationRequests.length === 0 ? (
          <Paper sx={{
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(20px)',
            borderRadius: 2,
            padding: 4,
            textAlign: 'center',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }}>
            <AssignmentIcon sx={{ fontSize: 64, color: '#8b5cf6', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 1 }}>
              No verification requests found
            </Typography>
            <Typography sx={{ color: '#a1a1aa' }}>
              {statusFilter ? `No requests with status: ${statusFilter}` : 'No verification requests in the system yet.'}
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {verificationRequests.map((request, index) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card sx={{
                  background: 'rgba(26, 26, 46, 0.8)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: 2,
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{
                          width: 48,
                          height: 48,
                          background: 'linear-gradient(45deg, #8b5cf6, #6366f1)',
                          fontSize: '1.2rem'
                        }}>
                          {request.user ? `${request.user.first_name?.[0]}${request.user.last_name?.[0]}` : 'U'}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ color: '#e5e7eb' }}>
                            {request.user ? `${request.user.first_name} ${request.user.last_name}` : 'Unknown User'}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                            @{request.user?.username} • {request.user?.email}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#6b7280' }}>
                            Submitted: {formatDate(request.created_at)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                          label={request.status.replace('_', ' ').toUpperCase()}
                          sx={{
                            backgroundColor: getStatusColor(request.status).bg,
                            color: getStatusColor(request.status).color,
                            fontWeight: 600
                          }}
                        />
                      </Box>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 3 }} />

                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                        Document Information
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                        <Chip 
                          label={`Type: ${request.documents_type?.replace('_', ' ').toUpperCase()}`}
                          sx={{ backgroundColor: 'rgba(99, 102, 241, 0.2)', color: '#6366f1' }}
                        />
                        {request.phone_verified_at && (
                          <Chip 
                            label="Phone Verified ✓"
                            sx={{ backgroundColor: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}
                          />
                        )}
                      </Box>
                      
                      {request.notes && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" sx={{ color: '#a1a1aa', fontStyle: 'italic' }}>
                            Notes: "{request.notes}"
                          </Typography>
                        </Box>
                      )}

                      {/* Documents */}
                      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        {request.id_document_url && (
                          <Box>
                            <Typography variant="body2" sx={{ color: '#8b5cf6', mb: 1 }}>
                              ID Document
                            </Typography>
                            <Box sx={{ position: 'relative' }}>
                              <img
                                src={`http://localhost:3001${request.id_document_url}`}
                                alt="ID Document"
                                style={{
                                  width: 200,
                                  height: 150,
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                  border: '1px solid rgba(139, 92, 246, 0.3)',
                                  cursor: 'pointer'
                                }}
                                onClick={() => openImageModal(request.id_document_url!)}
                              />
                              <IconButton
                                onClick={() => openImageModal(request.id_document_url!)}
                                sx={{
                                  position: 'absolute',
                                  top: 8,
                                  right: 8,
                                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                  color: 'white',
                                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.8)' }
                                }}
                                size="small"
                              >
                                <FullscreenIcon />
                              </IconButton>
                            </Box>
                          </Box>
                        )}

                        {request.address_document_url && (
                          <Box>
                            <Typography variant="body2" sx={{ color: '#8b5cf6', mb: 1 }}>
                              Address Document
                            </Typography>
                            <Box sx={{ position: 'relative' }}>
                              <img
                                src={`http://localhost:3001${request.address_document_url}`}
                                alt="Address Document"
                                style={{
                                  width: 200,
                                  height: 150,
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                  border: '1px solid rgba(139, 92, 246, 0.3)',
                                  cursor: 'pointer'
                                }}
                                onClick={() => openImageModal(request.address_document_url!)}
                              />
                              <IconButton
                                onClick={() => openImageModal(request.address_document_url!)}
                                sx={{
                                  position: 'absolute',
                                  top: 8,
                                  right: 8,
                                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                  color: 'white',
                                  '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.8)' }
                                }}
                                size="small"
                              >
                                <FullscreenIcon />
                              </IconButton>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {request.status === 'rejected' && request.rejection_reason && (
                      <Box sx={{ mb: 3 }}>
                        <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 2 }} />
                        <Typography variant="body2" sx={{ color: '#ef4444' }}>
                          <strong>Rejection Reason:</strong> {request.rejection_reason}
                        </Typography>
                      </Box>
                    )}

                    <Divider sx={{ borderColor: 'rgba(139, 92, 246, 0.2)', mb: 3 }} />

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      {request.status === 'pending' || request.status === 'under_review' ? (
                        <Button
                          onClick={() => handleReviewRequest(request)}
                          variant="contained"
                          sx={{
                            background: 'linear-gradient(45deg, #8b5cf6, #6366f1)',
                            '&:hover': { background: 'linear-gradient(45deg, #7c3aed, #4f46e5)' }
                          }}
                        >
                          Review Request
                        </Button>
                      ) : (
                        <Typography variant="body2" sx={{ color: '#a1a1aa' }}>
                          {request.reviewed_at ? `Reviewed on ${formatDate(request.reviewed_at)}` : 'Completed'}
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </Box>
        )}

        {/* Review Dialog */}
        <Dialog 
          open={showReviewDialog} 
          onClose={() => setShowReviewDialog(false)}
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
            Review Verification Request
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ color: '#e5e7eb', mb: 2 }}>
                Review verification request for: <strong>{selectedRequest?.user?.first_name} {selectedRequest?.user?.last_name}</strong>
              </Typography>
            </Box>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel sx={{ color: '#8b5cf6' }}>Decision</InputLabel>
              <Select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value as any)}
                label="Decision"
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="approved">✅ Approve</MenuItem>
                <MenuItem value="rejected">❌ Reject</MenuItem>
                <MenuItem value="requires_additional_docs">📋 Request Additional Documents</MenuItem>
              </Select>
            </FormControl>

            {reviewStatus === 'rejected' && (
              <TextField
                autoFocus
                margin="dense"
                label="Rejection Reason"
                multiline
                rows={3}
                fullWidth
                variant="outlined"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please explain why the verification was rejected..."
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
            )}
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={() => setShowReviewDialog(false)} 
              sx={{ color: '#a1a1aa' }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitReview} 
              disabled={actionLoading}
              sx={{ color: '#8b5cf6' }}
            >
              {actionLoading ? <CircularProgress size={20} sx={{ color: '#8b5cf6' }} /> : 'Submit Review'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Image Modal */}
        <Modal
          open={showImageModal}
          onClose={() => setShowImageModal(false)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.9)'
          }}
        >
          <Box sx={{ position: 'relative', maxWidth: '95vw', maxHeight: '95vh', outline: 'none' }}>
            <IconButton
              onClick={() => setShowImageModal(false)}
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
              <ModalCloseIcon />
            </IconButton>
            <img
              src={selectedImage}
              alt="Document"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: '8px'
              }}
            />
          </Box>
        </Modal>
      </Container>
    </motion.div>
  );
}

export default AdminVerification;