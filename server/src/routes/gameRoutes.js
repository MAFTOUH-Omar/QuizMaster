const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Game = require('../models/Game');
const { selectQuestions } = require('../utils/questionSelector');

// Démarrer une nouvelle partie
router.post('/start', auth, async (req, res) => {
  try {
    const { category, difficulty, questionCount = 10 } = req.body;

    // Vérifier si une partie est déjà en cours
    const activeGame = await Game.findOne({
      player: req.user.id,
      status: 'in_progress'
    });

    if (activeGame) {
      return res.status(400).json({
        message: 'Une partie est déjà en cours'
      });
    }

    // Sélectionner les questions de manière intelligente
    const questions = await selectQuestions(
      req.user.id,
      category,
      difficulty,
      questionCount
    );

    if (questions.length === 0) {
      return res.status(404).json({
        message: 'Aucune question disponible pour cette catégorie et ce niveau'
      });
    }

    // Créer une nouvelle partie
    const game = new Game({
      player: req.user.id,
      category,
      difficulty,
      questions: questions.map(q => ({
        question: q._id,
        isCorrect: null
      })),
      startTime: new Date(),
      status: 'in_progress'
    });

    await game.save();

    // Retourner les questions sans les réponses
    const questionsWithoutAnswers = questions.map(q => ({
      id: q._id,
      text: q.text,
      options: q.options,
      category: q.category,
      difficulty: q.difficulty
    }));

    res.json({
      gameId: game._id,
      questions: questionsWithoutAnswers
    });
  } catch (error) {
    console.error('Erreur lors du démarrage de la partie:', error);
    res.status(500).json({
      message: 'Erreur lors du démarrage de la partie'
    });
  }
});

// Soumettre les réponses
router.post('/:gameId/submit', auth, async (req, res) => {
  try {
    const { answers } = req.body;
    const game = await Game.findOne({
      _id: req.params.gameId,
      player: req.user.id,
      status: 'in_progress'
    });

    if (!game) {
      return res.status(404).json({
        message: 'Partie non trouvée'
      });
    }

    // Vérifier les réponses
    const questions = await Question.find({
      _id: { $in: game.questions.map(q => q.question) }
    });

    let score = 0;
    const results = game.questions.map((q, index) => {
      const question = questions.find(q2 => q2._id.toString() === q.question.toString());
      const isCorrect = question.correctAnswer === answers[index];
      if (isCorrect) score += 10;
      return {
        questionId: q.question,
        isCorrect
      };
    });

    // Mettre à jour la partie
    game.questions = results;
    game.score = score;
    game.endTime = new Date();
    game.status = 'completed';
    await game.save();

    res.json({
      score,
      results
    });
  } catch (error) {
    console.error('Erreur lors de la soumission des réponses:', error);
    res.status(500).json({
      message: 'Erreur lors de la soumission des réponses'
    });
  }
});

// Obtenir l'historique des parties
router.get('/history', auth, async (req, res) => {
  try {
    const games = await Game.find({ player: req.user.id })
      .sort({ startTime: -1 })
      .populate('questions.question', 'text category difficulty')
      .select('-questions.question.options -questions.question.correctAnswer');

    res.json(games);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'historique:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération de l\'historique'
    });
  }
});

module.exports = router; 