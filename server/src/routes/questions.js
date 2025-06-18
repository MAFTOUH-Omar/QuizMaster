const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Question } = require('../models');
const { auth, isAdmin } = require('../middleware/auth');
const { Op } = require('sequelize');

// Validation middleware
const questionValidation = [
  body('text').trim().notEmpty(),
  body('options').isArray({ min: 2, max: 4 }),
  body('correctAnswer').trim().notEmpty(),
  body('category').isIn(['general', 'science', 'history', 'geography', 'sports', 'entertainment']),
  body('difficulty').isIn(['easy', 'medium', 'hard']),
  body('points').isInt({ min: 1 })
];

// Create question (Admin only)
router.post('/', auth, isAdmin, questionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const question = await Question.create({
      ...req.body
    });

    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all questions (Admin only)
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    const { category, difficulty, isActive } = req.query;
    const where = {};

    if (category) where.category = category;
    if (difficulty) where.difficulty = difficulty;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const questions = await Question.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get question by ID (Admin only)
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update question (Admin only)
router.put('/:id', auth, isAdmin, questionValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const question = await Question.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await question.update(req.body);
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete question (Admin only)
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await question.destroy();
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle question active status (Admin only)
router.patch('/:id/toggle', auth, isAdmin, async (req, res) => {
  try {
    const question = await Question.findByPk(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await question.update({ isActive: !question.isActive });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 