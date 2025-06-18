import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Grid,
  Switch,
  FormControlLabel,
  Tooltip,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';

const QuestionManagement = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    isActive: ''
  });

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

  const [formData, setFormData] = useState({
    text: '',
    category: '',
    difficulty: '',
    points: 10,
    options: ['', '', '', ''],
    correctAnswer: '',
    isActive: true
  });

  // Charger les questions
  const loadQuestions = async () => {
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.difficulty) queryParams.append('difficulty', filters.difficulty);
      if (filters.isActive !== '') queryParams.append('isActive', filters.isActive);

      const response = await fetch(`http://localhost:5000/api/questions?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des questions');
      }

      const data = await response.json();
      setQuestions(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [filters]);

  // Ouvrir le dialogue d'édition
  const handleEdit = (question) => {
    setEditingQuestion(question);
    setFormData({
      text: question.text,
      category: question.category,
      difficulty: question.difficulty,
      points: question.points,
      options: question.options,
      correctAnswer: question.correctAnswer,
      isActive: question.isActive
    });
    setDialogOpen(true);
  };

  // Ouvrir le dialogue de visualisation
  const handleView = (question) => {
    setViewingQuestion(question);
    setViewDialogOpen(true);
  };

  // Supprimer une question
  const handleDelete = async (questionId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette question ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/questions/${questionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression');
      }

      toast.success('Question supprimée avec succès');
      loadQuestions();
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Activer/Désactiver une question
  const handleToggleActive = async (questionId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/questions/${questionId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la modification');
      }

      toast.success('Statut de la question modifié');
      loadQuestions();
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Sauvegarder les modifications
  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = editingQuestion 
        ? `http://localhost:5000/api/questions/${editingQuestion.id}`
        : 'http://localhost:5000/api/questions';
      
      const method = editingQuestion ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          options: formData.options.filter(opt => opt.trim())
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la sauvegarde');
      }

      toast.success(editingQuestion ? 'Question modifiée avec succès' : 'Question créée avec succès');
      setDialogOpen(false);
      setEditingQuestion(null);
      resetForm();
      loadQuestions();
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      text: '',
      category: '',
      difficulty: '',
      points: 10,
      options: ['', '', '', ''],
      correctAnswer: '',
      isActive: true
    });
  };

  // Gérer les changements d'options
  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  // Ajouter une option
  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  };

  // Supprimer une option
  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
      
      if (formData.correctAnswer === formData.options[index]) {
        setFormData(prev => ({
          ...prev,
          correctAnswer: ''
        }));
      }
    }
  };

  // Filtrer les questions
  const filteredQuestions = questions.filter(question => {
    if (filters.category && question.category !== filters.category) return false;
    if (filters.difficulty && question.difficulty !== filters.difficulty) return false;
    if (filters.isActive !== '' && question.isActive !== (filters.isActive === 'true')) return false;
    return true;
  });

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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Layout>
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={() => navigate('/dashboard')} sx={{ mr: 2 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h4" component="h1">
              Gestion des Questions
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingQuestion(null);
              resetForm();
              setDialogOpen(true);
            }}
          >
            Nouvelle Question
          </Button>
        </Box>

        {/* Filtres */}
        <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Filtres
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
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
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Difficulté</InputLabel>
                <Select
                  value={filters.difficulty}
                  onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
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
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Statut</InputLabel>
                <Select
                  value={filters.isActive}
                  onChange={(e) => setFilters(prev => ({ ...prev, isActive: e.target.value }))}
                  label="Statut"
                >
                  <MenuItem value="">Tous</MenuItem>
                  <MenuItem value="true">Actives</MenuItem>
                  <MenuItem value="false">Inactives</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                variant="outlined"
                onClick={() => setFilters({ category: '', difficulty: '', isActive: '' })}
                fullWidth
              >
                Réinitialiser
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Table des questions */}
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Question</TableCell>
                <TableCell>Catégorie</TableCell>
                <TableCell>Difficulté</TableCell>
                <TableCell>Points</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredQuestions.map((question) => (
                <TableRow key={question.id}>
                  <TableCell sx={{ maxWidth: 300 }}>
                    <Typography variant="body2" noWrap>
                      {question.text}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={getCategoryLabel(question.category)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getDifficultyLabel(question.difficulty)} 
                      color={getDifficultyColor(question.difficulty)}
                      size="small" 
                    />
                  </TableCell>
                  <TableCell>{question.points}</TableCell>
                  <TableCell>
                    <Chip
                      label={question.isActive ? 'Active' : 'Inactive'}
                      color={question.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Tooltip title="Voir">
                        <IconButton size="small" onClick={() => handleView(question)}>
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Modifier">
                        <IconButton size="small" onClick={() => handleEdit(question)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={question.isActive ? 'Désactiver' : 'Activer'}>
                        <IconButton 
                          size="small" 
                          onClick={() => handleToggleActive(question.id)}
                          color={question.isActive ? 'warning' : 'success'}
                        >
                          {question.isActive ? <InactiveIcon /> : <ActiveIcon />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDelete(question.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredQuestions.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="textSecondary">
              Aucune question trouvée
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Dialogue d'édition/création */}
      <Dialog 
        open={dialogOpen} 
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingQuestion ? 'Modifier la Question' : 'Nouvelle Question'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Question"
                multiline
                rows={3}
                value={formData.text}
                onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  label="Catégorie"
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Difficulté</InputLabel>
                <Select
                  value={formData.difficulty}
                  onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                  label="Difficulté"
                >
                  {difficulties.map((diff) => (
                    <MenuItem key={diff.value} value={diff.value}>
                      {diff.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Points"
                type="number"
                value={formData.points}
                onChange={(e) => setFormData(prev => ({ ...prev, points: parseInt(e.target.value) || 0 }))}
                inputProps={{ min: 1, max: 100 }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                }
                label="Question active"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Options de réponse
              </Typography>
              {formData.options.map((option, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    label={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                  />
                  {formData.options.length > 2 && (
                    <IconButton
                      color="error"
                      onClick={() => removeOption(index)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>
              ))}
              {formData.options.length < 6 && (
                <Button
                  startIcon={<AddIcon />}
                  onClick={addOption}
                  variant="outlined"
                >
                  Ajouter une option
                </Button>
              )}
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Réponse correcte</InputLabel>
                <Select
                  value={formData.correctAnswer}
                  onChange={(e) => setFormData(prev => ({ ...prev, correctAnswer: e.target.value }))}
                  label="Réponse correcte"
                >
                  {formData.options
                    .filter(opt => opt.trim())
                    .map((option, index) => (
                      <MenuItem key={index} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            <CancelIcon sx={{ mr: 1 }} />
            Annuler
          </Button>
          <Button onClick={handleSave} variant="contained">
            <SaveIcon sx={{ mr: 1 }} />
            Sauvegarder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogue de visualisation */}
      <Dialog 
        open={viewDialogOpen} 
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Détails de la Question</DialogTitle>
        <DialogContent>
          {viewingQuestion && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="h6" gutterBottom>
                {viewingQuestion.text}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Chip label={getCategoryLabel(viewingQuestion.category)} />
                <Chip 
                  label={getDifficultyLabel(viewingQuestion.difficulty)} 
                  color={getDifficultyColor(viewingQuestion.difficulty)}
                />
                <Chip label={`${viewingQuestion.points} points`} />
                <Chip
                  label={viewingQuestion.isActive ? 'Active' : 'Inactive'}
                  color={viewingQuestion.isActive ? 'success' : 'default'}
                />
              </Box>

              <Typography variant="h6" gutterBottom>
                Options de réponse :
              </Typography>
              <Box sx={{ ml: 2 }}>
                {viewingQuestion.options.map((option, index) => (
                  <Typography 
                    key={index} 
                    variant="body1" 
                    sx={{ 
                      mb: 1,
                      color: option === viewingQuestion.correctAnswer ? 'success.main' : 'text.primary',
                      fontWeight: option === viewingQuestion.correctAnswer ? 'bold' : 'normal'
                    }}
                  >
                    {index + 1}. {option}
                    {option === viewingQuestion.correctAnswer && ' ✓'}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
    </Layout>
  );
};

export default QuestionManagement; 