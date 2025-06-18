import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  Typography,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  Alert,
  Grid
} from '@mui/material';
import {
  CheckCircle as CorrectIcon,
  Cancel as IncorrectIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';

const Results = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentGame, questions, answers, loading, error } = useSelector(
    (state) => state.game
  );

  useEffect(() => {
    if (!currentGame) {
      navigate('/play');
    }
  }, [currentGame, navigate]);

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

  if (!currentGame) {
    return null;
  }

  const correctAnswers = questions.filter(
    (question, index) => question.correctAnswer === answers[index]?.answer
  ).length;

  const score = (correctAnswers / questions.length) * 100;

  return (
    <Layout>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mb: 4
          }}
        >
          <TrophyIcon
            sx={{ fontSize: 60, color: 'primary.main', mb: 2 }}
          />
          <Typography variant="h4" gutterBottom>
            Résultats
          </Typography>
          <Typography variant="h2" color="primary" gutterBottom>
            {score}%
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {correctAnswers} bonnes réponses sur {questions.length}
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Paper
              elevation={2}
              sx={{
                p: 2,
                textAlign: 'center',
                bgcolor: 'primary.light',
                color: 'primary.contrastText'
              }}
            >
              <Typography variant="h6">Catégorie</Typography>
              <Typography variant="body1">
                {currentGame.category}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper
              elevation={2}
              sx={{
                p: 2,
                textAlign: 'center',
                bgcolor: 'secondary.light',
                color: 'secondary.contrastText'
              }}
            >
              <Typography variant="h6">Difficulté</Typography>
              <Typography variant="body1">
                {currentGame.difficulty}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper
              elevation={2}
              sx={{
                p: 2,
                textAlign: 'center',
                bgcolor: 'success.light',
                color: 'success.contrastText'
              }}
            >
              <Typography variant="h6">Temps</Typography>
              <Typography variant="body1">
                {currentGame.duration} secondes
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Typography variant="h5" gutterBottom>
          Détail des réponses
        </Typography>
        <List>
          {questions.map((question, index) => {
            const isCorrect =
              question.correctAnswer === answers[index]?.answer;
            return (
              <React.Fragment key={question._id}>
                <ListItem>
                  <Box sx={{ width: '100%' }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 1
                      }}
                    >
                      {isCorrect ? (
                        <CorrectIcon color="success" sx={{ mr: 1 }} />
                      ) : (
                        <IncorrectIcon color="error" sx={{ mr: 1 }} />
                      )}
                      <Typography variant="subtitle1">
                        Question {index + 1}
                      </Typography>
                    </Box>
                    <Typography variant="body1" gutterBottom>
                      {question.question}
                    </Typography>
                    <Typography
                      variant="body2"
                      color={isCorrect ? 'success.main' : 'error.main'}
                    >
                      Votre réponse: {answers[index]?.answer || 'Non répondue'}
                    </Typography>
                    {!isCorrect && (
                      <Typography variant="body2" color="success.main">
                        Bonne réponse: {question.correctAnswer}
                      </Typography>
                    )}
                  </Box>
                </ListItem>
                {index < questions.length - 1 && <Divider />}
              </React.Fragment>
            );
          })}
        </List>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/play')}
          >
            Nouvelle partie
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard')}
          >
            Retour au tableau de bord
          </Button>
        </Box>
      </Paper>
    </Layout>
  );
};

export default Results; 