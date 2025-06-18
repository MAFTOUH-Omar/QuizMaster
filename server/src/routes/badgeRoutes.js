const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const BadgeService = require('../services/badgeService');

// Obtenir tous les badges disponibles
router.get('/', auth, async (req, res) => {
  try {
    const badges = await BadgeService.getAllBadges();
    res.json(badges);
  } catch (error) {
    console.error('Erreur lors de la récupération des badges:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des badges'
    });
  }
});

// Obtenir les badges d'un utilisateur
router.get('/user', auth, async (req, res) => {
  try {
    const badges = await BadgeService.getUserBadges(req.user.id);
    res.json(badges);
  } catch (error) {
    console.error('Erreur lors de la récupération des badges de l\'utilisateur:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des badges'
    });
  }
});

// Vérifier si un utilisateur a un badge spécifique
router.get('/:badgeId/check', auth, async (req, res) => {
  try {
    const hasBadge = await BadgeService.hasBadge(req.user.id, req.params.badgeId);
    res.json({ hasBadge });
  } catch (error) {
    console.error('Erreur lors de la vérification du badge:', error);
    res.status(500).json({
      message: 'Erreur lors de la vérification du badge'
    });
  }
});

module.exports = router; 