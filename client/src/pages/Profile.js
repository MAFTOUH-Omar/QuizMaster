import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  Divider,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  EmojiEvents as TrophyIcon,
  Star as StarIcon,
  Timer as TimerIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import Layout from '../components/Layout';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Charger les statistiques utilisateur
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
      toast.error(error.message);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Mettre à jour le profil
  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors de la mise à jour');
      }

      const updatedUser = await response.json();
      toast.success('Profil mis à jour avec succès');
      setEditing(false);
      
      // Mettre à jour le state Redux si nécessaire
      // dispatch(updateUser(updatedUser));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Changer le mot de passe
  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Le nouveau mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors du changement de mot de passe');
      }

      toast.success('Mot de passe modifié avec succès');
      setPasswordDialog(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer le compte
  const handleDeleteAccount = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du compte');
      }

      toast.success('Compte supprimé avec succès');
      // Rediriger vers la page de connexion
      window.location.href = '/login';
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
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

  return (
    <Layout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Informations du profil */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" component="h1">
                  Mon Profil
                </Typography>
                {!editing ? (
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => setEditing(true)}
                    variant="outlined"
                  >
                    Modifier
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      startIcon={<CancelIcon />}
                      onClick={() => {
                        setEditing(false);
                        setFormData({
                          username: user?.username || '',
                          email: user?.email || ''
                        });
                      }}
                      variant="outlined"
                    >
                      Annuler
                    </Button>
                    <Button
                      startIcon={<SaveIcon />}
                      onClick={handleUpdateProfile}
                      variant="contained"
                      disabled={loading}
                    >
                      Sauvegarder
                    </Button>
                  </Box>
                )}
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PersonIcon sx={{ mr: 2, color: 'primary.main' }} />
                  <Typography variant="h6">Informations personnelles</Typography>
                </Box>
                
                <TextField
                  fullWidth
                  label="Nom d'utilisateur"
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  disabled={!editing}
                  sx={{ mb: 2 }}
                />
                
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={!editing}
                  sx={{ mb: 2 }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Membre depuis le {new Date(user?.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>

                {user?.lastLogin && (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TimerIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Dernière connexion : {new Date(user.lastLogin).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Actions
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    startIcon={<LockIcon />}
                    onClick={() => setPasswordDialog(true)}
                    variant="outlined"
                  >
                    Changer le mot de passe
                  </Button>
                  <Button
                    onClick={handleDeleteAccount}
                    variant="outlined"
                    color="error"
                  >
                    Supprimer le compte
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Statistiques */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Mes Statistiques
              </Typography>
              
              {stats ? (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <StatCard
                      title="Parties jouées"
                      value={stats.totalGames}
                      icon={<TimerIcon />}
                      color="primary"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <StatCard
                      title="Score total"
                      value={stats.totalScore}
                      icon={<TrophyIcon />}
                      color="success"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <StatCard
                      title="Score moyen"
                      value={Math.round(stats.averageScore)}
                      icon={<StarIcon />}
                      color="warning"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <StatCard
                      title="Badges"
                      value={stats.badgesCount}
                      icon={<StarIcon />}
                      color="secondary"
                    />
                  </Grid>
                </Grid>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              )}

              {stats && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Performances par catégorie
                  </Typography>
                  {stats.bestCategory && (
                    <Chip
                      label={`Meilleure catégorie: ${stats.bestCategory}`}
                      color="success"
                      sx={{ mr: 1, mb: 1 }}
                    />
                  )}
                  {stats.worstCategory && (
                    <Chip
                      label={`Catégorie à améliorer: ${stats.worstCategory}`}
                      color="warning"
                    />
                  )}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Dialogue de changement de mot de passe */}
        <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Changer le mot de passe</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Mot de passe actuel"
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
              sx={{ mb: 2, mt: 1 }}
            />
            <TextField
              fullWidth
              label="Nouveau mot de passe"
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Confirmer le nouveau mot de passe"
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialog(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleChangePassword}
              variant="contained"
              disabled={loading}
            >
              Changer le mot de passe
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Layout>
  );
};

export default Profile; 