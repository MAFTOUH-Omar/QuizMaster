import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Card,
  CardContent,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Timer as TimerIcon,
  NavigateNext as NextIcon,
  NavigateBefore as PreviousIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Help as HelpIcon
} from '@mui/icons-material';
import { startGame, submitAnswers } from '../store/slices/gameSlice';
import Layout from '../components/Layout';

const Play = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentGame, questions, currentQuestionIndex, loading, error } = useSelector(state => state.game);
  const { user } = useSelector(state => state.auth);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentGame && questions.length > 0) {
      setTimeRemaining(30);
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentGame, questions, currentQuestionIndex]);

  const handleStartGame = async () => {
    if (!selectedCategory || !selectedDifficulty) {
      return;
    }

    try {
      await dispatch(startGame({
        category: selectedCategory,
        difficulty: selectedDifficulty,
        questionCount: 10
      })).unwrap();
    } catch (error) {
      console.error('Erreur lors du démarrage de la partie:', error);
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const answerArray = questions.map(q => answers[q.id] || null);
      await dispatch(submitAnswers({
        gameId: currentGame.id,
        answers: answerArray
      })).unwrap();
      navigate('/results');
    } catch (error) {
      console.error('Erreur lors de la soumission des réponses:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      dispatch({ type: 'game/nextQuestion' });
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      dispatch({ type: 'game/previousQuestion' });
    }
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
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <Typography color="error">{error}</Typography>
        </Box>
      </Layout>
    );
  }

  if (!currentGame) {
    return (
      <Layout>
        <Box maxWidth="600px" mx="auto" mt={4}>
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom align="center">
              Nouvelle Partie
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Catégorie</InputLabel>
                  <Select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    label="Catégorie"
                  >
                    <MenuItem value="general">Général</MenuItem>
                    <MenuItem value="science">Science</MenuItem>
                    <MenuItem value="history">Histoire</MenuItem>
                    <MenuItem value="geography">Géographie</MenuItem>
                    <MenuItem value="sports">Sports</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Difficulté</InputLabel>
                  <Select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    label="Difficulté"
                  >
                    <MenuItem value="easy">Facile</MenuItem>
                    <MenuItem value="medium">Moyen</MenuItem>
                    <MenuItem value="hard">Difficile</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  onClick={handleStartGame}
                  disabled={!selectedCategory || !selectedDifficulty}
                >
                  Commencer la partie
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Layout>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <Layout>
      <Box maxWidth="800px" mx="auto" mt={4}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h5">
              Question {currentQuestionIndex + 1} sur {questions.length}
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <TimerIcon color={timeRemaining <= 10 ? "error" : "primary"} />
              <Typography variant="h6" color={timeRemaining <= 10 ? "error" : "primary"}>
                {timeRemaining}s
              </Typography>
            </Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={(currentQuestionIndex + 1) / questions.length * 100}
            sx={{ mb: 3 }}
          />

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Typography variant="h6" component="div">
                  {currentQuestion.text}
                </Typography>
                <Tooltip title={currentQuestion.isNew ? "Nouvelle question" : "Question déjà vue"}>
                  <IconButton size="small">
                    {currentQuestion.isNew ? <HelpIcon color="primary" /> : <CheckCircleIcon color="action" />}
                  </IconButton>
                </Tooltip>
              </Box>
              <FormControl component="fieldset">
                <FormLabel component="legend">Choisissez votre réponse :</FormLabel>
                <RadioGroup
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerSelect(currentQuestion.id, e.target.value)}
                >
                  {currentQuestion.options.map((option, index) => (
                    <FormControlLabel
                      key={index}
                      value={option}
                      control={<Radio />}
                      label={option}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </CardContent>
          </Card>

          <Box display="flex" justifyContent="space-between">
            <Button
              variant="outlined"
              startIcon={<PreviousIcon />}
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              Précédent
            </Button>
            {currentQuestionIndex === questions.length - 1 ? (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? <CircularProgress size={24} /> : 'Terminer'}
              </Button>
            ) : (
              <Button
                variant="contained"
                endIcon={<NextIcon />}
                onClick={handleNext}
              >
                Suivant
              </Button>
            )}
          </Box>
        </Paper>
      </Box>
    </Layout>
  );
};

export default Play; 