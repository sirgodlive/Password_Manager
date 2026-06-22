import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  Stack,
  Paper,
} from '@mui/material';
import {
  Group as GroupIcon,
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeGroups: 0,
    totalMembers: 0,
    monthlySpent: 0,
    savings: 0,
  });

  const [recentGroups, setRecentGroups] = useState([]);

  useEffect(() => {
    // Simulated data - in production, fetch from API
    setStats({
      activeGroups: 3,
      totalMembers: 12,
      monthlySpent: 45.99,
      savings: 89.50,
    });
    
    setRecentGroups([
      { id: 1, name: 'Premium Spotify Family', platform: 'Spotify', members: 5, price: 3.99 },
      { id: 2, name: 'Netflix 4K Group', platform: 'Netflix', members: 4, price: 5.99 },
      { id: 3, name: 'YouTube Premium', platform: 'YouTube', members: 6, price: 2.50 },
    ]);
  }, []);

  const statCards = [
    {
      title: 'Active Groups',
      value: stats.activeGroups,
      icon: <GroupIcon />,
      color: '#6C63FF',
    },
    {
      title: 'Total Members',
      value: stats.totalMembers,
      icon: <PeopleIcon />,
      color: '#FF6584',
    },
    {
      title: 'Monthly Spent',
      value: `$${stats.monthlySpent}`,
      icon: <MoneyIcon />,
      color: '#00C9A7',
    },
    {
      title: 'Total Savings',
      value: `$${stats.savings}`,
      icon: <TrendingUpIcon />,
      color: '#FFB800',
    },
  ];

  return (
    <Box>
      {/* Welcome Section */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: 'linear-gradient(135deg, #6C63FF 0%, #4A42CC 100%)',
          color: 'white',
          borderRadius: '16px',
        }}
      >
        <Typography variant="h4" gutterBottom>
          Welcome back, {user?.username}! 👋
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          You're saving money with {stats.activeGroups} active groups. 
          Your total savings so far: ${stats.savings}
        </Typography>
        <Button
          component={Link}
          to="/groups/create"
          variant="contained"
          sx={{
            mt: 2,
            bgcolor: 'white',
            color: 'primary.main',
            '&:hover': {
              bgcolor: 'rgba(255,255,255,0.9)',
            },
          }}
        >
          Create New Group
        </Button>
      </Paper>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stat.value}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: `${stat.color}20`,
                      color: stat.color,
                      width: 48,
                      height: 48,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Groups */}
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        Your Active Groups
      </Typography>
      <Grid container spacing={3}>
        {recentGroups.map((group) => (
          <Grid item xs={12} md={4} key={group.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h6">{group.name}</Typography>
                    <Chip
                      label={group.platform}
                      size="small"
                      sx={{ mt: 1, bgcolor: 'primary.light', color: 'white' }}
                    />
                  </Box>
                  <Typography variant="h6" color="primary">
                    ${group.price}/mo
                  </Typography>
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="textSecondary">
                      Members
                    </Typography>
                    <Typography variant="body2">
                      {group.members}/5
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(group.members / 5) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
                <Button
                  component={Link}
                  to={`/groups/${group.id}`}
                  fullWidth
                  variant="outlined"
                  sx={{ mt: 2 }}
                >
                  View Group
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Dashboard;