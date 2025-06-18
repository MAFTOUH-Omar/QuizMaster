const Question = require('../models/Question');
const Game = require('../models/Game');

/**
 * Sélectionne des questions de manière intelligente en tenant compte de l'historique du joueur
 * @param {string} userId - ID de l'utilisateur
 * @param {string} category - Catégorie des questions
 * @param {string} difficulty - Niveau de difficulté
 * @param {number} count - Nombre de questions à sélectionner
 * @returns {Promise<Array>} - Liste des questions sélectionnées
 */
const selectQuestions = async (userId, category, difficulty, count) => {
  try {
    // Récupérer l'historique des questions déjà vues par le joueur
    const playedGames = await Game.find({ player: userId })
      .select('questions')
      .lean();

    const seenQuestionIds = new Set();
    playedGames.forEach(game => {
      game.questions.forEach(q => seenQuestionIds.add(q.question.toString()));
    });

    // Récupérer toutes les questions disponibles pour la catégorie et la difficulté
    const availableQuestions = await Question.find({
      category,
      difficulty,
      isActive: true,
      _id: { $nin: Array.from(seenQuestionIds) }
    }).lean();

    // Si pas assez de questions non vues, compléter avec des questions vues
    if (availableQuestions.length < count) {
      const remainingCount = count - availableQuestions.length;
      const seenQuestions = await Question.find({
        category,
        difficulty,
        isActive: true,
        _id: { $in: Array.from(seenQuestionIds) }
      })
        .sort({ createdAt: 1 }) // Prendre les plus anciennes questions vues
        .limit(remainingCount)
        .lean();

      return [...availableQuestions, ...seenQuestions];
    }

    // Mélanger les questions disponibles
    const shuffledQuestions = availableQuestions.sort(() => Math.random() - 0.5);

    // Sélectionner le nombre demandé de questions
    return shuffledQuestions.slice(0, count);
  } catch (error) {
    console.error('Erreur lors de la sélection des questions:', error);
    throw error;
  }
};

module.exports = {
  selectQuestions
}; 