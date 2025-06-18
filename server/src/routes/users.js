const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { User, GameHistory, Score } = require('../models');
const { auth, isAdmin } = require('../middleware/auth');
const { Op } = require('sequelize');

// Get all users (Admin only)
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [{
        model: require('../models').Badge,
        as: 'badges',
        through: { attributes: [] }
      }]
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('username').optional().trim().isLength({ min: 3 }),
  body('email').optional().isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updates = {};
    if (req.body.username) updates.username = req.body.username;
    if (req.body.email) updates.email = req.body.email;

    await req.user.update(updates);

    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Change password
router.put('/change-password', auth, [
  body('currentPassword').exists(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    await user.update({ password: newPassword });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = {
      totalGames: await GameHistory.count({ where: { userId: req.user.id } }),
      totalScore: 0,
      badgesCount: 0,
      averageScore: 0,
      bestCategory: null,
      worstCategory: null
    };

    // Get user badges count
    const userWithBadges = await User.findByPk(req.user.id, {
      include: [{
        model: require('../models').Badge,
        as: 'badges',
        through: { attributes: [] }
      }]
    });
    stats.badgesCount = userWithBadges.badges.length;

    // Calculate average score
    const scores = await Score.findAll({ where: { userId: req.user.id } });
    if (scores.length > 0) {
      stats.totalScore = scores.reduce((acc, score) => acc + score.score, 0);
      stats.averageScore = stats.totalScore / scores.length;
    }

    // Find best and worst categories
    const categoryScores = {};
    scores.forEach(score => {
      if (!categoryScores[score.category]) {
        categoryScores[score.category] = [];
      }
      categoryScores[score.category].push(score.score);
    });

    let bestAvg = -1;
    let worstAvg = Infinity;

    Object.entries(categoryScores).forEach(([category, scores]) => {
      const avg = scores.reduce((acc, score) => acc + score, 0) / scores.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        stats.bestCategory = category;
      }
      if (avg < worstAvg) {
        worstAvg = avg;
        stats.worstCategory = category;
      }
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user account
router.delete('/profile', auth, async (req, res) => {
  try {
    await req.user.destroy();
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 