const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Question, Score, GameHistory, Notification } = require('../models');
const { auth } = require('../middleware/auth');
const { Op, fn, col } = require('sequelize');

// Start a new quiz
router.post('/start', auth, [
  body('category').isIn(['general', 'science', 'history', 'geography', 'sports', 'entertainment']),
  body('difficulty').isIn(['easy', 'medium', 'hard'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { category, difficulty } = req.body;

    // Get random questions using Sequelize
    const questions = await Question.findAll({
      where: {
        category,
        difficulty,
        isActive: true
      },
      order: fn('RAND'),
      limit: 10
    });

    if (questions.length < 10) {
      return res.status(400).json({ 
        message: 'Not enough questions available for this category and difficulty' 
      });
    }

    // Create game history
    const gameHistory = await GameHistory.create({
      userId: req.user.id,
      category,
      difficulty,
      questions: questions.map(q => ({
        questionId: q.id,
        timeSpent: 0
      }))
    });

    // Return questions without correct answers
    const questionsForPlayer = questions.map(q => ({
      id: q.id,
      text: q.text,
      options: q.options,
      category: q.category,
      difficulty: q.difficulty,
      points: q.points
    }));

    res.json({
      gameId: gameHistory.id,
      questions: questionsForPlayer
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit answers and end quiz
router.post('/:gameId/submit', auth, [
  body('answers').isArray(),
  body('answers.*.questionId').isInt(),
  body('answers.*.answer').notEmpty(),
  body('answers.*.timeSpent').isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const gameHistory = await GameHistory.findOne({
      where: {
        id: req.params.gameId,
        userId: req.user.id
      }
    });

    if (!gameHistory) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (gameHistory.completed) {
      return res.status(400).json({ message: 'Game already completed' });
    }

    let totalScore = 0;
    let correctAnswers = 0;
    const updatedQuestions = [];

    // Process each answer
    for (const answer of req.body.answers) {
      const question = await Question.findByPk(answer.questionId);
      if (!question) continue;

      const isCorrect = answer.answer === question.correctAnswer;
      const questionScore = isCorrect ? question.points : 0;
      
      updatedQuestions.push({
        questionId: answer.questionId,
        userAnswer: answer.answer,
        isCorrect,
        timeSpent: answer.timeSpent
      });

      totalScore += questionScore;
      if (isCorrect) correctAnswers++;
    }

    // Update game history
    await gameHistory.update({
      score: totalScore,
      questionsAnswered: req.body.answers.length,
      correctAnswers,
      totalTime: req.body.answers.reduce((acc, a) => acc + a.timeSpent, 0),
      averageTimePerQuestion: req.body.answers.reduce((acc, a) => acc + a.timeSpent, 0) / req.body.answers.length,
      questions: updatedQuestions,
      completed: true
    });

    // Create or update score
    const [score, created] = await Score.findOrCreate({
      where: {
        userId: req.user.id,
        category: gameHistory.category
      },
      defaults: {
        score: totalScore,
        gamesPlayed: 1,
        correctAnswers,
        totalAnswers: req.body.answers.length,
        averageTime: gameHistory.averageTimePerQuestion,
        bestScore: totalScore
      }
    });

    if (!created) {
      await score.update({
        score: score.score + totalScore,
        gamesPlayed: score.gamesPlayed + 1,
        correctAnswers: score.correctAnswers + correctAnswers,
        totalAnswers: score.totalAnswers + req.body.answers.length,
        averageTime: (score.averageTime + gameHistory.averageTimePerQuestion) / 2,
        bestScore: Math.max(score.bestScore, totalScore)
      });
    }

    // Check for new high score
    const isHighScore = await Score.findOne({
      where: {
        category: gameHistory.category,
        score: { [Op.gt]: totalScore }
      }
    });

    if (!isHighScore) {
      await Notification.create({
        userId: req.user.id,
        type: 'achievement',
        title: 'New High Score!',
        message: `Congratulations! You achieved a new high score in ${gameHistory.category} (${gameHistory.difficulty})`,
        data: {
          category: gameHistory.category,
          difficulty: gameHistory.difficulty,
          score: totalScore
        }
      });
    }

    res.json({
      score: totalScore,
      correctAnswers,
      totalQuestions: req.body.answers.length,
      gameHistory
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get top 10 scores by category
router.get('/leaderboard/:category', auth, async (req, res) => {
  try {
    const { difficulty } = req.query;
    const where = { category: req.params.category };
    if (difficulty) where.difficulty = difficulty;

    const topScores = await Score.findAll({
      where,
      include: [{
        model: require('../models').User,
        as: 'user',
        attributes: ['username']
      }],
      order: [['score', 'DESC']],
      limit: 10
    });

    res.json(topScores);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's game history
router.get('/history', auth, async (req, res) => {
  try {
    const { category, difficulty, limit = 10 } = req.query;
    const where = { userId: req.user.id };
    
    if (category) where.category = category;
    if (difficulty) where.difficulty = difficulty;

    const history = await GameHistory.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 