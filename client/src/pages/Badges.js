import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  CircularProgress,
  Alert
} from '@mui/material';
import axios from 'axios';
import BadgeDisplay from '../components/BadgeDisplay';
import Layout from '../components/Layout';

const Badges = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [userBadges, setUserBadges] = useState([]);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const [userBadgesRes, allBadgesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/badges/user', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:5000/api/badges', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        setUserBadges(userBadgesRes.data);
        setAllBadges(allBadgesRes.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des badges:', error);
        setError('Erreur lors de la récupération des badges');
      } finally {
        setLoading(false);
      }
    };

    fetchBadges();
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Layout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Box maxWidth="800px" mx="auto" mt={4}>
          <Alert severity="error">{error}</Alert>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box maxWidth="1200px" mx="auto" mt={4}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom align="center">
            Badges
          </Typography>

          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              centered
            >
              <Tab label={`Mes Badges (${userBadges.length})`} />
              <Tab label="Tous les Badges" />
            </Tabs>
          </Box>

          {activeTab === 0 ? (
            userBadges.length === 0 ? (
              <Typography variant="body1" align="center" color="text.secondary">
                Vous n'avez pas encore gagné de badges. Jouez pour en gagner !
              </Typography>
            ) : (
              <BadgeDisplay badges={userBadges} showDetails={true} />
            )
          ) : (
            <BadgeDisplay badges={allBadges} showDetails={true} />
          )}
        </Paper>
      </Box>
    </Layout>
  );
};

export default Badges; 