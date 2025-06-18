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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Alert,
  Divider,
  Pagination
} from '@mui/material';
import {
  History as HistoryIcon,
  EmojiEvents as TrophyIcon,
  Timer as TimerIcon,
  Category as CategoryIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';

const History = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: ''
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  const categories = [
    { value: 'general', label: 'Général' },
    { value: 'science', label: 'Sciences' },
    { value: 'history', label: 'Histoire' },
    { value: 'geography', label: 'Géographie' },
    { value: 'sports', label: 'Sports' },
    { value: 'entertainment', label: 'Divertissement' }
  ];

  const difficulties = [
    { value: 'easy', label: 'Facile' },
    { value: 'medium', label: 'Moyen' },
    { value: 'hard', label: 'Difficile' }
  ];

  // Charger l'historique
  const loadHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.difficulty) queryParams.append('difficulty', filters.difficulty);
      queryParams.append('limit', itemsPerPage);
      queryParams.append('offset', (page - 1) * itemsPerPage);

      const response = await fetch(`http://localhost:5000/api/quiz/history?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement de l\'historique');
      }

      const data = await response.json();
      setHistory(data);
      
      // Calculer le nombre total de pages (approximation)
      setTotalPages(Math.ceil(data.length / itemsPerPage) || 1);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Charger les statistiques
  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des statistiques');
      }

      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  useEffect(() => {
    loadHistory();
    loadStats();
  }, [filters, page]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(1); // Reset to first page when filters change
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const getCategoryLabel = (category) => {
    return categories.find(cat => cat.value === category)?.label || category;
  };

  const getDifficultyLabel = (difficulty) => {
    return difficulties.find(diff => diff.value === difficulty)?.label || difficulty;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const StatCard = ({ title, value, icon, color = 'primary' }) => (
    <Card elevation={2}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {React.cloneElement(icon, { color, sx: { mr: 1 } })}
          <Typography variant="h6" component="h3">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" color={color}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading && history.length === 0) {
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
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <HistoryIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
              <Typography variant="h4" component="h1">
                Historique des Parties
              </Typography>
            </Box>
            <Button
              startIcon={<RefreshIcon />}
              onClick={() => {
                loadHistory();
                loadStats();
              }}
              variant="outlined"
            >
              Actualiser
            </Button>
          </Box>

          {/* Statistiques */}
          {stats && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom>
                Statistiques générales
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    title="Total parties"
                    value={stats.totalGames}
                    icon={<TimerIcon />}
                    color="primary"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    title="Score total"
                    value={stats.totalScore}
                    icon={<TrophyIcon />}
                    color="success"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    title="Score moyen"
                    value={Math.round(stats.averageScore)}
                    icon={<TrendingUpIcon />}
                    color="warning"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard
                    title="Badges"
                    value={stats.badgesCount}
                    icon={<TrophyIcon />}
                    color="secondary"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Filtres */}
          <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Filtres
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Catégorie</InputLabel>
                  <Select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    label="Catégorie"
                  >
                    <MenuItem value="">Toutes</MenuItem>
                    {categories.map((cat) => (
                      <MenuItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Difficulté</InputLabel>
                  <Select
                    value={filters.difficulty}
                    onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                    label="Difficulté"
                  >
                    <MenuItem value="">Toutes</MenuItem>
                    {difficulties.map((diff) => (
                      <MenuItem key={diff.value} value={diff.value}>
                        {diff.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setFilters({ category: '', difficulty: '' });
                    setPage(1);
                  }}
                  fullWidth
                >
                  Réinitialiser
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Table de l'historique */}
          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Catégorie</TableCell>
                  <TableCell>Difficulté</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Questions</TableCell>
                  <TableCell>Durée</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.map((game) => (
                  <TableRow key={game.id}>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(game.createdAt).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(game.createdAt).toLocaleTimeString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getCategoryLabel(game.category)} 
                        size="small"
                        icon={<CategoryIcon />}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getDifficultyLabel(game.difficulty)} 
                        color={getDifficultyColor(game.difficulty)}
                        size="small" 
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${game.score} points`}
                        color={getScoreColor(game.score)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {game.questionsAnswered || 0} / {game.totalQuestions || 0}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {game.duration ? formatDuration(game.duration) : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Voir les détails">
                        <IconButton 
                          size="small"
                          onClick={() => window.open(`/results/${game.id}`, '_blank')}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {history.length === 0 && !loading && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <HistoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Aucune partie jouée
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Commencez à jouer pour voir votre historique ici !
              </Typography>
              <Button
                variant="contained"
                onClick={() => window.location.href = '/play'}
              >
                Jouer maintenant
              </Button>
            </Box>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}

          {/* Résumé des filtres actifs */}
          {(filters.category || filters.difficulty) && (
            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                Filtres actifs : 
                {filters.category && ` Catégorie: ${getCategoryLabel(filters.category)}`}
                {filters.difficulty && ` Difficulté: ${getDifficultyLabel(filters.difficulty)}`}
              </Typography>
            </Alert>
          )}
        </Paper>
      </Container>
    </Layout>
  );
};

export default History; 