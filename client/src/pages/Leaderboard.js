import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid
} from '@mui/material';
import Layout from '../components/Layout';
import { getLeaderboard } from '../store/slices/scoreSlice';

const categories = [
  'Histoire',
  'Géographie',
  'Science',
  'Culture générale',
  'Sport',
  'Art'
];

const difficulties = ['facile', 'moyen', 'difficile'];

const Leaderboard = () => {
  const dispatch = useDispatch();
  const { leaderboard, loading, error } = useSelector((state) => state.score);
  const [selectedCategory, setSelectedCategory] = useState('Histoire');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  useEffect(() => {
    dispatch(getLeaderboard({ category: selectedCategory, difficulty: selectedDifficulty }));
  }, [dispatch, selectedCategory, selectedDifficulty]);

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
  };

  const handleDifficultyChange = (event) => {
    setSelectedDifficulty(event.target.value);
  };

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
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Classement
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={selectedCategory}
                label="Catégorie"
                onChange={handleCategoryChange}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Difficulté</InputLabel>
              <Select
                value={selectedDifficulty}
                label="Difficulté"
                onChange={handleDifficultyChange}
              >
                <MenuItem value="">Toutes</MenuItem>
                {difficulties.map((difficulty) => (
                  <MenuItem key={difficulty} value={difficulty}>
                    {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Rang</TableCell>
                <TableCell>Joueur</TableCell>
                <TableCell align="right">Score</TableCell>
                <TableCell align="right">Temps</TableCell>
                <TableCell align="right">Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaderboard?.map((entry, index) => (
                <TableRow
                  key={entry._id}
                  sx={{
                    '&:nth-of-type(odd)': { backgroundColor: 'action.hover' }
                  }}
                >
                  <TableCell component="th" scope="row">
                    {index + 1}
                  </TableCell>
                  <TableCell>{entry.username}</TableCell>
                  <TableCell align="right">{entry.score}%</TableCell>
                  <TableCell align="right">{entry.duration}s</TableCell>
                  <TableCell align="right">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
              {leaderboard?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Aucun score disponible
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Layout>
  );
};

export default Leaderboard; 