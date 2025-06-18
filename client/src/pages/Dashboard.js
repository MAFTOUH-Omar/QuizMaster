import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Timer as TimerIcon,
  Star as StarIcon,
  Add as AddIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { getUserStats } from '../store/slices/scoreSlice';
import { getGameHistory } from '../store/slices/scoreSlice';

const StatCard = ({ title, value, icon }) => (
  <Paper
    elevation={3}
    sx={{
      p: 2,
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      {icon}
      <Typography variant="h6" component="h2" sx={{ ml: 1 }}>
        {title}
      </Typography>
    </Box>
    <Typography variant="h4" component="div" sx={{ flexGrow: 1 }}>
      {value}
    </Typography>
  </Paper>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userStats, gameHistory, loading } = useSelector((state) => state.score);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getUserStats());
    dispatch(getGameHistory({ limit: 5 }));
  }, [dispatch]);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh'
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Layout>
      <Grid container spacing={3}>
        {/* Statistiques */}
        <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            Bienvenue, {user?.username}!
          </Typography>
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Meilleur Score"
            value={userStats?.bestScore || 0}
            icon={<TrophyIcon color="primary" />}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Parties Jouées"
            value={userStats?.gamesPlayed || 0}
            icon={<TimerIcon color="primary" />}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Badges"
            value={userStats?.badges?.length || 0}
            icon={<StarIcon color="primary" />}
          />
        </Grid>

        {/* Dernières parties */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Dernières parties</Typography>
              <Button
                variant="outlined"
                onClick={() => navigate('/history')}
              >
                Voir tout
              </Button>
            </Box>
            <List>
              {gameHistory?.map((game, index) => (
                <React.Fragment key={game._id}>
                  <ListItem>
                    <ListItemText
                      primary={`${game.category} - ${game.difficulty}`}
                      secondary={`Score: ${game.score} - ${new Date(
                        game.createdAt
                      ).toLocaleDateString()}`}
                    />
                  </ListItem>
                  {index < gameHistory.length - 1 && <Divider />}
                </React.Fragment>
              ))}
              {gameHistory?.length === 0 && (
                <ListItem>
                  <ListItemText primary="Aucune partie jouée" />
                </ListItem>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Actions rapides */}
        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Actions rapides
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate('/play')}
              >
                Nouvelle partie
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/leaderboard')}
              >
                Voir le classement
              </Button>
              
              <Button
                variant="outlined"
                onClick={() => navigate('/history')}
              >
                Voir l'historique
              </Button>
              
              {/* Bouton Ajouter Question - visible seulement pour les admins */}
              {user?.role === 'admin' && (
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/add-question')}
                >
                  Ajouter Question
                </Button>
              )}
              
              {/* Bouton Gérer Utilisateurs - visible seulement pour les admins */}
              {user?.role === 'admin' && (
                <Button
                  variant="outlined"
                  color="info"
                  startIcon={<PersonIcon />}
                  onClick={() => navigate('/users')}
                >
                  Gérer Utilisateurs
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default Dashboard; 