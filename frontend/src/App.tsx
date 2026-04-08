import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Typography, Container, Alert, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SignupData, LoginData } from './types';
import Dashboard from './pages/Dashboard';
import BrowseTrades from './pages/BrowseTrades';
import PostTrade from './pages/PostTrade';
import EditTrade from './pages/EditTrade';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import TradeDetail from './pages/TradeDetail';
import VerifyAccount from './pages/VerifyAccount';
import MyWatchlist from './pages/MyWatchlist';
import AdminVerification from './pages/AdminVerification';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6366f1',
    },
    secondary: {
      main: '#8b5cf6',
    },
    background: {
      default: '#0f0f23',
      paper: '#1a1a2e',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    username: '',
    bio: '',
    location: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, signup, isLoading } = useAuth();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user starts typing
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isLogin) {
        const loginData: LoginData = {
          email: formData.email,
          password: formData.password
        };
        const response = await login(loginData);
        if (response.success) {
          navigate('/dashboard');
        } else {
          setError(response.message || 'Login failed');
        }
      } else {
        const signupData: SignupData = {
          email: formData.email,
          password: formData.password,
          first_name: formData.first_name,
          last_name: formData.last_name,
          username: formData.username,
          bio: formData.bio,
          location: formData.location,
          phone: formData.phone
        };
        const response = await signup(signupData);
        if (response.success) {
          navigate('/dashboard');
        } else {
          setError(response.message || 'Signup failed');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 0',
      }}
    >
      <Container maxWidth="sm">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Box
            sx={{
              background: 'rgba(26, 26, 46, 0.8)',
              backdropFilter: 'blur(20px)',
              borderRadius: 4,
              padding: 4,
              border: '1px solid rgba(139, 92, 246, 0.2)',
            }}
          >
            <Typography variant="h4" align="center" className="shimmer-text" sx={{ mb: 3 }}>
              {isLogin ? 'Welcome Back' : 'Join Barter Buddy'}
            </Typography>
            
            <Typography variant="body1" align="center" sx={{ color: '#8b5cf6', mb: 4 }}>
              {isLogin ? 'Sign in to start trading' : 'Create your account to get started'}
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3, backgroundColor: 'rgba(211, 47, 47, 0.1)' }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    background: 'rgba(15, 15, 35, 0.8)',
                    color: 'white',
                    fontSize: '1rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </motion.div>

              {!isLogin && (
                <>
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <input
                        type="text"
                        name="first_name"
                        placeholder="First Name"
                        value={formData.first_name}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          background: 'rgba(15, 15, 35, 0.8)',
                          color: 'white',
                          fontSize: '1rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <input
                        type="text"
                        name="last_name"
                        placeholder="Last Name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        required
                        style={{
                          width: '100%',
                          padding: '1rem',
                          borderRadius: '8px',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          background: 'rgba(15, 15, 35, 0.8)',
                          color: 'white',
                          fontSize: '1rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </motion.div>
                  </Box>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <input
                      type="text"
                      name="username"
                      placeholder="Username"
                      value={formData.username}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '1rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        background: 'rgba(15, 15, 35, 0.8)',
                        color: 'white',
                        fontSize: '1rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <input
                      type="text"
                      name="location"
                      placeholder="Location (optional)"
                      value={formData.location}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '1rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        background: 'rgba(15, 15, 35, 0.8)',
                        color: 'white',
                        fontSize: '1rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </motion.div>
                </>
              )}
              
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    background: 'rgba(15, 15, 35, 0.8)',
                    color: 'white',
                    fontSize: '1rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </motion.div>

              <motion.button
                type="submit"
                disabled={isSubmitting || isLoading}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="gradient-button"
                style={{
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  fontSize: '1.1rem',
                  borderRadius: '8px',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  fontWeight: 600,
                  opacity: isSubmitting ? 0.7 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {isSubmitting && <CircularProgress size={20} color="inherit" />}
                {isLogin ? 'Sign In' : 'Create Account'}
              </motion.button>

              <Typography align="center" sx={{ color: '#8b5cf6' }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <motion.span
                  whileHover={{ color: '#ec4899' }}
                  style={{ cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setFormData({
                      email: '',
                      password: '',
                      first_name: '',
                      last_name: '',
                      username: '',
                      bio: '',
                      location: '',
                      phone: ''
                    });
                  }}
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </motion.span>
              </Typography>
            </Box>
          </Box>
        </motion.div>
      </Container>
    </motion.div>
  );
}

function Home() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Floating particles */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: 4,
              height: 4,
              background: '#8b5cf6',
              borderRadius: '50%',
            }}
            animate={{
              x: [0, 100, 0],
              y: [0, -100, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            initial={{
              left: `${20 + i * 15}%`,
              top: `${30 + i * 10}%`,
            }}
          />
        ))}
      </div>

      <div style={{ textAlign: 'center', zIndex: 1 }}>
        <motion.h1
          className="shimmer-text"
          style={{ 
            fontSize: '4.5rem', 
            margin: 0, 
            marginBottom: '1rem',
            fontWeight: 700,
            lineHeight: 1.1,
          }}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          Barter Buddy
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{ 
            fontSize: '1.8rem', 
            color: '#8b5cf6',
            marginBottom: '3rem',
            maxWidth: '600px',
            margin: '0 auto 3rem',
          }}
        >
          Trade goods and services with your community
        </motion.p>
        
        <motion.button
          className="gradient-button"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          whileHover={{ scale: 1.08, y: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/auth')}
          style={{
            color: 'white',
            border: 'none',
            padding: '1.2rem 3rem',
            fontSize: '1.3rem',
            borderRadius: '12px',
            cursor: 'pointer',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}
        >
          Get Started
        </motion.button>
      </div>
    </motion.div>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/browse" element={<BrowseTrades />} />
              <Route path="/trade/:id" element={<TradeDetail />} />
              <Route path="/post-trade" element={<PostTrade />} />
              <Route path="/edit-trade/:id" element={<EditTrade />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/verify-account" element={<VerifyAccount />} />
              <Route path="/watchlist" element={<MyWatchlist />} />
              <Route path="/admin/verification" element={<AdminVerification />} />
            </Routes>
          </AnimatePresence>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
