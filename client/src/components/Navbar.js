import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar
} from '@mui/material';
import {
  AccountCircle,
  Dashboard as DashboardIcon,
  Leaderboard as LeaderboardIcon,
  Add as AddIcon,
  ExitToApp as LogoutIcon,
  ManageAccounts,
  History as HistoryIcon
} from '@mui/icons-material';
import { logout } from '../store/slices/authSlice';
import NotificationCenter from './NotificationCenter';

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          QuizMaster
        </Typography>

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              color="inherit"
              startIcon={<DashboardIcon />}
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </Button>
            <Button
              color="inherit"
              startIcon={<LeaderboardIcon />}
              onClick={() => navigate('/leaderboard')}
            >
              Classement
            </Button>
            <Button
              color="inherit"
              startIcon={<HistoryIcon />}
              onClick={() => navigate('/history')}
            >
              Historique
            </Button>

            {user?.role === 'admin' && (
              <Button
                color="inherit"
                startIcon={<AddIcon />}
                onClick={() => navigate('/add-question')}
              >
                Ajouter Question
              </Button>
            )}

            {user?.role === 'admin' && (
              <Button
                color="inherit"
                startIcon={<ManageAccounts />}
                onClick={() => navigate('/questions')}
              >
                Manage Question
              </Button>
            )}

            <NotificationCenter />

            <IconButton
              size="large"
              onClick={handleMenu}
              color="inherit"
            >
              {user?.avatar ? (
                <Avatar
                  src={user.avatar}
                  alt={user.username}
                  sx={{ width: 32, height: 32 }}
                />
              ) : (
                <AccountCircle />
              )}
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={() => {
                handleClose();
                navigate('/profile');
              }}>
                Profil
              </MenuItem>
              <MenuItem onClick={() => {
                handleClose();
                navigate('/badges');
              }}>
                Badges
              </MenuItem>
              {user?.role === 'admin' && (
                <MenuItem onClick={() => {
                  handleClose();
                  navigate('/users');
                }}>
                  Gérer Utilisateurs
                </MenuItem>
              )}
              {user?.role === 'admin' && (
                <MenuItem onClick={() => {
                  handleClose();
                  navigate('/questions');
                }}>
                  Gérer Questions
                </MenuItem>
              )}
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1 }} />
                Déconnexion
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box>
            <Button color="inherit" onClick={() => navigate('/login')}>
              Connexion
            </Button>
            <Button color="inherit" onClick={() => navigate('/register')}>
              Inscription
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar; 