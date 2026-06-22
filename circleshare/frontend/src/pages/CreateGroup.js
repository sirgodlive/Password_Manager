import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stepper,
  Step,
  StepLabel,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Chip,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const steps = ['Group Details', 'Pricing & Slots', 'Rules & Settings'];

const CreateGroup = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    platform: 'spotify',
    customPlatformName: '',
    totalSlots: 5,
    basePrice: 19.99,
    currency: 'USD',
    rules: '',
    requireLocationMatch: false,
    countryRestriction: '',
  });

  const platforms = [
    { value: 'spotify', label: 'Spotify', icon: '🎵' },
    { value: 'netflix', label: 'Netflix', icon: '🎬' },
    { value: 'showmax', label: 'Showmax', icon: '📺' },
    { value: 'youtube', label: 'YouTube Premium', icon: '▶️' },
    { value: 'disney', label: 'Disney+', icon: '🏰' },
    { value: 'hbo', label: 'HBO Max', icon: '🎭' },
    { value: 'apple', label: 'Apple One', icon: '🍎' },
    { value: 'amazon', label: 'Amazon Prime', icon: '📦' },
    { value: 'other', label: 'Other', icon: '🔗' },
  ];

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(
        'http://localhost:5000/api/groups/create',
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      navigate(`/groups/${response.data.group._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Group Name"
                value={formData.name}
                onChange={handleChange('name')}
                required
                placeholder="e.g., Premium Spotify Family"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={handleChange('description')}
                placeholder="Describe your group, any special requirements..."
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <FormControl fullWidth required>
                <InputLabel>Platform</InputLabel>
                <Select
                  value={formData.platform}
                  onChange={handleChange('platform')}
                  label="Platform"
                >
                  {platforms.map((p) => (
                    <MenuItem key={p.value} value={p.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <span>{p.icon}</span>
                        {p.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>Select the service you're sharing</FormHelperText>
              </FormControl>
            </Grid>
            {formData.platform === 'other' && (
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Custom Platform Name"
                  value={formData.customPlatformName}
                  onChange={handleChange('customPlatformName')}
                  required
                  placeholder="e.g., Tidal"
                />
              </Grid>
            )}
          </Grid>
        );

      case 1:
        const pricePerSlot = formData.basePrice / formData.totalSlots;
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Total Slots Available"
                type="number"
                value={formData.totalSlots}
                onChange={handleChange('totalSlots')}
                required
                inputProps={{ min: 2, max: 10 }}
                helperText="Number of people who can join (including you)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Monthly Base Price"
                type="number"
                value={formData.basePrice}
                onChange={handleChange('basePrice')}
                required
                inputProps={{ min: 0.99, step: 0.01 }}
                helperText="Total monthly cost of the subscription"
              />
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ bgcolor: 'primary.light', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Price Breakdown
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography>Base Price</Typography>
                    <Typography>${formData.basePrice}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography>÷ {formData.totalSlots} members</Typography>
                    <Typography>${(formData.basePrice / formData.totalSlots).toFixed(2)} each</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                    <Typography>Price per Person</Typography>
                    <Typography>${pricePerSlot.toFixed(2)}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Group Rules"
                multiline
                rows={4}
                value={formData.rules}
                onChange={handleChange('rules')}
                placeholder="Set your group rules (e.g., payment policies, profile naming conventions)"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Country Restriction</InputLabel>
                <Select
                  value={formData.countryRestriction}
                  onChange={handleChange('countryRestriction')}
                  label="Country Restriction"
                >
                  <MenuItem value="">No restriction</MenuItem>
                  <MenuItem value="US">United States</MenuItem>
                  <MenuItem value="UK">United Kingdom</MenuItem>
                  <MenuItem value="CA">Canada</MenuItem>
                  <MenuItem value="AU">Australia</MenuItem>
                  <MenuItem value="DE">Germany</MenuItem>
                  <MenuItem value="FR">France</MenuItem>
                </Select>
                <FormHelperText>Some services require members to be in the same country</FormHelperText>
              </FormControl>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
        <Typography variant="h4" gutterBottom>
          Create a Circle
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
          Set up a sharing group for your favorite subscription service
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          {renderStepContent()}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            variant="outlined"
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
            disabled={loading}
          >
            {loading 
              ? 'Creating...' 
              : activeStep === steps.length - 1 
                ? 'Create Group' 
                : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateGroup;