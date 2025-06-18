import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';

const AddQuestion = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    text: '',
    category: '',
    difficulty: '',
    points: 10,
    options: ['', '', '', ''],
    correctAnswer: ''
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

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, '']
      }));
    }
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
      
      // Si la réponse correcte était l'option supprimée, la réinitialiser
      if (formData.correctAnswer === formData.options[index]) {
        setFormData(prev => ({
          ...prev,
          correctAnswer: ''
        }));
      }
    }
  };

  const validateForm = () => {
    if (!formData.text.trim()) {
      toast.error('La question est requise');
      return false;
    }
    if (!formData.category) {
      toast.error('La catégorie est requise');
      return false;
    }
    if (!formData.difficulty) {
      toast.error('La difficulté est requise');
      return false;
    }
    if (formData.points < 1) {
      toast.error('Les points doivent être supérieurs à 0');
      return false;
    }
    if (formData.options.filter(opt => opt.trim()).length < 2) {
      toast.error('Au moins 2 options sont requises');
      return false;
    }
    if (!formData.correctAnswer) {
      toast.error('La réponse correcte est requise');
      return false;
    }
    if (!formData.options.includes(formData.correctAnswer)) {
      toast.error('La réponse correcte doit correspondre à une des options');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          options: formData.options.filter(opt => opt.trim()) // Filtrer les options vides
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la création de la question');
      }

      const question = await response.json();
      toast.success('Question créée avec succès !');
      
      // Réinitialiser le formulaire
      setFormData({
        text: '',
        category: '',
        difficulty: '',
        points: 10,
        options: ['', '', '', ''],
        correctAnswer: ''
      });
      
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton 
            onClick={() => navigate('/dashboard')}
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Ajouter une Question
          </Typography>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          Créez une nouvelle question pour enrichir la base de données du quiz.
        </Alert>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Question */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Question"
                multiline
                rows={3}
                value={formData.text}
                onChange={(e) => handleInputChange('text', e.target.value)}
                placeholder="Entrez votre question ici..."
                required
              />
            </Grid>

            {/* Catégorie et Difficulté */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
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
                  onChange={(e) => handleInputChange('difficulty', e.target.value)}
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

            {/* Points */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Points"
                type="number"
                value={formData.points}
                onChange={(e) => handleInputChange('points', parseInt(e.target.value) || 0)}
                inputProps={{ min: 1, max: 100 }}
                required
              />
            </Grid>

            {/* Options */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Options de réponse
              </Typography>
              {formData.options.map((option, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    label={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                  />
                  {formData.options.length > 2 && (
                    <IconButton
                      color="error"
                      onClick={() => removeOption(index)}
                      sx={{ alignSelf: 'center' }}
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
                  sx={{ mb: 2 }}
                >
                  Ajouter une option
                </Button>
              )}
            </Grid>

            {/* Réponse correcte */}
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Réponse correcte</InputLabel>
                <Select
                  value={formData.correctAnswer}
                  onChange={(e) => handleInputChange('correctAnswer', e.target.value)}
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

            {/* Boutons */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                  disabled={loading}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                  disabled={loading}
                >
                  {loading ? 'Création...' : 'Créer la Question'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
    </Layout>
  );
};

export default AddQuestion; 