import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { VerificationService, CreateVerificationRequestInput } from '../services/verificationService';

function VerifyAccount() {
  const [formData, setFormData] = useState<CreateVerificationRequestInput>({
    documents_type: 'drivers_license',
    notes: ''
  });
  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [addressDocument, setAddressDocument] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleInputChange = (field: keyof CreateVerificationRequestInput, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleFileChange = (field: 'id_document' | 'address_document') => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only images (JPG, PNG, GIF, WebP) and PDF files are allowed.');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File too large. Maximum size is 10MB per file.');
      return;
    }

    if (field === 'id_document') {
      setIdDocument(file);
      setFormData(prev => ({ ...prev, id_document: file }));
    } else {
      setAddressDocument(file);
      setFormData(prev => ({ ...prev, address_document: file }));
    }
    setError('');
  };

  const handleSubmit = async () => {
    if (!idDocument || !addressDocument) {
      setError('Both ID document and address document are required.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const submitData = {
        ...formData,
        id_document: idDocument,
        address_document: addressDocument
      };

      const response = await VerificationService.submitVerificationRequest(submitData);

      if (response.success) {
        setSuccess('Verification request submitted successfully! You will be notified once reviewed.');
        setTimeout(() => {
          navigate('/profile');
        }, 2000);
      } else {
        setError(response.message || 'Failed to submit verification request');
      }
    } catch (error) {
      setError('An unexpected error occurred');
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
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" className="shimmer-text">
            Account Verification 🛡️
          </Typography>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/profile')}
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
            Back to Profile
          </motion.button>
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
          <Typography variant="h5" sx={{ color: '#8b5cf6', mb: 3 }}>
            Submit Verification Documents
          </Typography>

          <Typography sx={{ color: '#a1a1aa', mb: 4 }}>
            To verify your account, please upload the required documents. This helps build trust in the Barter Buddy community and unlocks premium features.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Document Type Selection */}
            <FormControl fullWidth>
              <InputLabel sx={{ color: '#8b5cf6' }}>ID Document Type</InputLabel>
              <Select
                value={formData.documents_type}
                onChange={(e) => handleInputChange('documents_type', e.target.value)}
                label="ID Document Type"
                sx={{
                  color: 'white',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(139, 92, 246, 0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8b5cf6' },
                }}
              >
                <MenuItem value="passport">Passport</MenuItem>
                <MenuItem value="drivers_license">Driver's License</MenuItem>
                <MenuItem value="national_id">National ID</MenuItem>
              </Select>
            </FormControl>

            {/* ID Document Upload */}
            <Box>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                Government-Issued ID Document
              </Typography>
              <input
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                id="id-document-upload"
                type="file"
                onChange={handleFileChange('id_document')}
              />
              <label htmlFor="id-document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  sx={{
                    color: '#8b5cf6',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                  }}
                >
                  Choose ID Document
                </Button>
              </label>
              {idDocument && (
                <Typography sx={{ color: '#22c55e', mt: 1, fontSize: '0.9rem' }}>
                  ✓ {idDocument.name} ({(idDocument.size / 1024 / 1024).toFixed(2)} MB)
                </Typography>
              )}
            </Box>

            {/* Address Document Upload */}
            <Box>
              <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
                Proof of Address
              </Typography>
              <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem', mb: 2 }}>
                Upload a recent utility bill, bank statement, or lease agreement showing your current address.
              </Typography>
              <input
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
                id="address-document-upload"
                type="file"
                onChange={handleFileChange('address_document')}
              />
              <label htmlFor="address-document-upload">
                <Button
                  variant="outlined"
                  component="span"
                  sx={{
                    color: '#8b5cf6',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    '&:hover': { borderColor: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                  }}
                >
                  Choose Address Document
                </Button>
              </label>
              {addressDocument && (
                <Typography sx={{ color: '#22c55e', mt: 1, fontSize: '0.9rem' }}>
                  ✓ {addressDocument.name} ({(addressDocument.size / 1024 / 1024).toFixed(2)} MB)
                </Typography>
              )}
            </Box>

            {/* Additional Notes */}
            <TextField
              label="Additional Notes (Optional)"
              multiline
              rows={3}
              fullWidth
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Any additional information you'd like to provide..."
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

            {/* Submit Button */}
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading || !idDocument || !addressDocument}
              sx={{
                background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                '&:hover': { background: 'linear-gradient(45deg, #5338f5, #7c3aed)' },
                '&:disabled': { opacity: 0.6 },
                py: 1.5
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
              ) : null}
              {loading ? 'Submitting...' : 'Submit Verification Request'}
            </Button>
          </Box>
        </Paper>

        {/* Information Section */}
        <Paper sx={{
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: 3,
          p: 3,
          mt: 3
        }}>
          <Typography variant="h6" sx={{ color: '#8b5cf6', mb: 2 }}>
            📋 Verification Process
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
              • Review time: 2-3 business days
            </Typography>
            <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
              • Documents must be clear and readable
            </Typography>
            <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
              • All personal information must match your profile
            </Typography>
            <Typography sx={{ color: '#a1a1aa', fontSize: '0.9rem' }}>
              • Your documents are securely stored and only used for verification
            </Typography>
          </Box>
        </Paper>
      </Container>
    </motion.div>
  );
}

export default VerifyAccount;