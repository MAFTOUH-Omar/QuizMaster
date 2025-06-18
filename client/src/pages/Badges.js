import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Tabs,
  Tab,
  Alert,
  Divider
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  Lock as LockIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';

const Badges = () => {
  const [loading, setLoading] = useState(true);
  const [allBadges, setAllBadges] = useState([]);
  const [myBadges, setMyBadges] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  // Charger tous les badges
  const loadAllBadges = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/badges', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des badges');
      }

      const data = await response.json();
      setAllBadges(data);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Charger les badges de l'utilisateur
  const loadMyBadges = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/badges/my-badges', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement de vos badges');
      }

      const data = await response.json();
      setMyBadges(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllBadges();
    loadMyBadges();
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'achievement': return 'primary';
      case 'streak': return 'success';
      case 'speed': return 'warning';
      case 'mastery': return 'secondary';
      case 'social': return 'info';
      default: return 'default';
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'achievement': return 'Réalisations';
      case 'streak': return 'Séries';
      case 'speed': return 'Vitesse';
      case 'mastery': return 'Maîtrise';
      case 'social': return 'Social';
      default: return category;
    }
  };

  const BadgeCard = ({ badge, isEarned = false, earnedAt = null }) => (
    <Card 
      elevation={isEarned ? 3 : 1} 
      sx={{ 
        height: '100%',
        position: 'relative',
        opacity: isEarned ? 1 : 0.7,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: isEarned ? 6 : 2
        }
      }}
    >
      <CardContent sx={{ textAlign: 'center', p: 3 }}>
        {/* Badge icon */}
        <Box sx={{ mb: 2 }}>
          <Typography 
            variant="h1" 
            sx={{ 
              fontSize: '3rem',
              filter: isEarned ? 'none' : 'grayscale(100%)'
            }}
          >
            {badge.icon}
          </Typography>
        </Box>

        {/* Badge name */}
        <Typography variant="h6" component="h3" gutterBottom>
          {badge.name}
        </Typography>

        {/* Badge description */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {badge.description}
        </Typography>

        {/* Badge category */}
        <Chip
          label={getCategoryLabel(badge.category)}
          color={getCategoryColor(badge.category)}
          size="small"
          sx={{ mb: 2 }}
        />

        {/* Earned status */}
        {isEarned ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <CheckIcon color="success" />
            <Typography variant="caption" color="success.main">
              Obtenu le {new Date(earnedAt).toLocaleDateString()}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <LockIcon color="disabled" />
            <Typography variant="caption" color="text.secondary">
              Non obtenu
            </Typography>
          </Box>
        )}

        {/* Progress indicator for unearned badges */}
        {!isEarned && badge.criteria && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Critères: {getCriteriaDescription(badge.criteria)}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const getCriteriaDescription = (criteria) => {
    switch (criteria.type) {
      case 'score':
        return `Atteindre ${criteria.value} points au total`;
      case 'gamesPlayed':
        return `Jouer ${criteria.value} parties`;
      case 'winStreak':
        return `Gagner ${criteria.value} parties d'affilée`;
      case 'categoryMastery':
        if (criteria.category === 'all') {
          return `Maîtriser toutes les catégories avec ${criteria.value} points`;
        } else {
          return `Maîtriser ${criteria.category} avec ${criteria.value} points`;
        }
      case 'fastAnswers':
        return `Répondre à ${criteria.value} questions en moins de ${criteria.timeLimit}s`;
      default:
        return 'Critères spécifiques';
    }
  };

  const earnedBadgeIds = myBadges.map(badge => badge.id);

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom>
              🏆 Badges
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Découvrez et débloquez tous les badges disponibles
            </Typography>
          </Box>

          {/* Stats */}
          <Box sx={{ mb: 4 }}>
            <Grid container spacing={2} justifyContent="center">
              <Grid item>
                <Chip
                  icon={<TrophyIcon />}
                  label={`${myBadges.length} badges obtenus`}
                  color="success"
                  variant="outlined"
                />
              </Grid>
              <Grid item>
                <Chip
                  icon={<StarIcon />}
                  label={`${allBadges.length - myBadges.length} badges restants`}
                  color="warning"
                  variant="outlined"
                />
              </Grid>
            </Grid>
          </Box>

          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs value={activeTab} onChange={handleTabChange} centered>
              <Tab label={`Tous les badges (${allBadges.length})`} />
              <Tab label={`Mes badges (${myBadges.length})`} />
            </Tabs>
          </Box>

          {/* Content based on active tab */}
          {activeTab === 0 && (
            <div>
              <Alert severity="info" sx={{ mb: 3 }}>
                Découvrez tous les badges disponibles. Continuez à jouer pour les débloquer !
              </Alert>
              
              <Grid container spacing={3}>
                {allBadges.map((badge) => (
                  <Grid item xs={12} sm={6} md={4} key={badge.id}>
                    <BadgeCard 
                      badge={badge} 
                      isEarned={earnedBadgeIds.includes(badge.id)}
                      earnedAt={myBadges.find(b => b.id === badge.id)?.user_badges?.earnedAt}
                    />
                  </Grid>
                ))}
              </Grid>
            </div>
          )}

          {activeTab === 1 && (
            <div>
              {myBadges.length > 0 ? (
                <>
                  <Alert severity="success" sx={{ mb: 3 }}>
                    Félicitations ! Vous avez obtenu {myBadges.length} badge{myBadges.length > 1 ? 's' : ''} !
                  </Alert>
                  
                  <Grid container spacing={3}>
                    {myBadges.map((badge) => (
                      <Grid item xs={12} sm={6} md={4} key={badge.id}>
                        <BadgeCard 
                          badge={badge} 
                          isEarned={true}
                          earnedAt={badge.user_badges?.earnedAt}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <StarIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Aucun badge obtenu pour le moment
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Commencez à jouer pour gagner vos premiers badges !
                  </Typography>
                </Box>
              )}
            </div>
          )}

          {/* Categories legend */}
          <Divider sx={{ my: 4 }} />
          <Box>
            <Typography variant="h6" gutterBottom>
              Types de badges
            </Typography>
            <Grid container spacing={2}>
              {['achievement', 'streak', 'speed', 'mastery', 'social'].map((category) => (
                <Grid item key={category}>
                  <Chip
                    label={getCategoryLabel(category)}
                    color={getCategoryColor(category)}
                    size="small"
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        </Paper>
      </Container>
    </Layout>
  );
};

export default Badges; 