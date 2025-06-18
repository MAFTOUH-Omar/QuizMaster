const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Badge, User, GameHistory, Score, Notification } = require('../models');
const { auth, isAdmin } = require('../middleware/auth');
const { Op } = require('sequelize');

// Create badge (Admin only)
router.post('/', auth, isAdmin, [
  body('name').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('icon').trim().notEmpty(),
  body('color').optional().isHexColor(),
  body('category').isIn(['achievement', 'streak', 'speed', 'mastery', 'social']),
  body('criteria').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const badge = await Badge.create(req.body);
    res.status(201).json(badge);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all badges
router.get('/', auth, async (req, res) => {
  try {
    const badges = await Badge.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']]
    });
    res.json(badges);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's badges
router.get('/my-badges', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Badge,
        as: 'badges',
        through: { attributes: ['earnedAt'] }
      }]
    });
    res.json(user.badges);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update badge (Admin only)
router.put('/:id', auth, isAdmin, [
  body('name').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty(),
  body('icon').optional().trim().notEmpty(),
  body('color').optional().isHexColor(),
  body('category').optional().isIn(['achievement', 'streak', 'speed', 'mastery', 'social']),
  body('criteria').optional().isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const badge = await Badge.findByPk(req.params.id);
    
    if (!badge) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    await badge.update(req.body);
    res.json(badge);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete badge (Admin only)
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    const badge = await Badge.findByPk(req.params.id);
    
    if (!badge) {
      return res.status(404).json({ message: 'Badge not found' });
    }

    // Remove badge from all users who have it
    await badge.setUsers([]);

    await badge.destroy();
    res.json({ message: 'Badge deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Check and award badges (called after game completion)
router.post('/check-awards', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{
        model: Badge,
        as: 'badges',
        through: { attributes: [] }
      }]
    });
    
    const badges = await Badge.findAll({ where: { isActive: true } });
    const newBadges = [];

    for (const badge of badges) {
      // Skip if user already has the badge
      if (user.badges.some(userBadge => userBadge.id === badge.id)) continue;

      let shouldAward = false;

      switch (badge.criteria.type) {
        case 'score':
          const totalScore = await Score.sum('score', { where: { userId: user.id } });
          shouldAward = totalScore >= badge.criteria.value;
          break;
        case 'gamesPlayed':
          const gamesCount = await GameHistory.count({ where: { userId: user.id } });
          shouldAward = gamesCount >= badge.criteria.value;
          break;
        case 'winStreak':
          // Implement win streak logic
          break;
        case 'categoryMastery':
          if (badge.criteria.category === 'all') {
            const categories = ['general', 'science', 'history', 'geography', 'sports', 'entertainment'];
            const masteryPromises = categories.map(category =>
              Score.findOne({
                where: {
                  userId: user.id,
                  category,
                  score: { [Op.gte]: badge.criteria.value }
                }
              })
            );
            const masteryResults = await Promise.all(masteryPromises);
            shouldAward = masteryResults.every(result => result !== null);
          } else {
            const categoryScore = await Score.findOne({
              where: {
                userId: user.id,
                category: badge.criteria.category,
                score: { [Op.gte]: badge.criteria.value }
              }
            });
            shouldAward = categoryScore !== null;
          }
          break;
      }

      if (shouldAward) {
        await user.addBadge(badge, { through: { earnedAt: new Date() } });
        newBadges.push(badge);

        // Create notification for new badge
        await Notification.create({
          userId: user.id,
          type: 'badge_earned',
          title: 'New Badge Earned!',
          message: `Congratulations! You earned the ${badge.name} badge!`,
          data: {
            badgeId: badge.id,
            badgeName: badge.name
          }
        });
      }
    }

    res.json({ newBadges });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 