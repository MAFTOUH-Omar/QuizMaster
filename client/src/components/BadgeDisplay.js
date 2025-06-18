import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tooltip,
  Grid,
  Chip,
  IconButton
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Info as InfoIcon
} from '@mui/icons-material';

const rarityColors = {
  common: '#9e9e9e',
  uncommon: '#4caf50',
  rare: '#2196f3',
  epic: '#9c27b0',
  legendary: '#ffd700'
};

const BadgeDisplay = ({ badges, showDetails = false }) => {
  return (
    <Grid container spacing={2}>
      {badges.map((badge) => (
        <Grid item xs={12} sm={6} md={4} key={badge._id}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              border: `2px solid ${rarityColors[badge.rarity]}`,
              '&:hover': {
                transform: 'translateY(-4px)',
                transition: 'transform 0.2s ease-in-out'
              }
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <TrophyIcon
                  sx={{
                    color: rarityColors[badge.rarity],
                    fontSize: 32,
                    mr: 1
                  }}
                />
                <Typography variant="h6" component="div">
                  {badge.name}
                </Typography>
                {showDetails && (
                  <Tooltip title={`${badge.xpReward} XP`}>
                    <IconButton size="small">
                      <InfoIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {badge.description}
              </Typography>

              {showDetails && (
                <Box mt={2}>
                  <Chip
                    label={badge.category}
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Chip
                    label={badge.rarity}
                    size="small"
                    sx={{
                      backgroundColor: rarityColors[badge.rarity],
                      color: 'white'
                    }}
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default BadgeDisplay; 