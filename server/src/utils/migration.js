const { User, Question, Score, GameHistory, Badge, Notification } = require('../models');
const bcrypt = require('bcryptjs');

/**
 * Script de migration pour transférer les données depuis MongoDB vers MySQL
 * Ce script doit être adapté selon votre structure de données MongoDB existante
 */

async function migrateUsers(mongoUsers) {
  console.log('Migration des utilisateurs...');
  
  for (const mongoUser of mongoUsers) {
    try {
      await User.create({
        username: mongoUser.username,
        email: mongoUser.email,
        password: mongoUser.password, // Assurez-vous que le mot de passe est déjà hashé
        role: mongoUser.role || 'player',
        avatar: mongoUser.avatar,
        isActive: mongoUser.isActive !== false,
        lastLogin: mongoUser.lastLogin,
        createdAt: mongoUser.createdAt,
        updatedAt: mongoUser.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration de l'utilisateur ${mongoUser.username}:`, error.message);
    }
  }
}

async function migrateQuestions(mongoQuestions) {
  console.log('Migration des questions...');
  
  for (const mongoQuestion of mongoQuestions) {
    try {
      await Question.create({
        text: mongoQuestion.question || mongoQuestion.text,
        category: mongoQuestion.category,
        difficulty: mongoQuestion.difficulty,
        options: mongoQuestion.options,
        correctAnswer: mongoQuestion.correctAnswer,
        explanation: mongoQuestion.explanation,
        points: mongoQuestion.points || 10,
        isActive: mongoQuestion.isActive !== false,
        createdAt: mongoQuestion.createdAt,
        updatedAt: mongoQuestion.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration de la question:`, error.message);
    }
  }
}

async function migrateScores(mongoScores) {
  console.log('Migration des scores...');
  
  for (const mongoScore of mongoScores) {
    try {
      // Vous devrez mapper l'ID utilisateur MongoDB vers l'ID MySQL
      const user = await User.findOne({ where: { email: mongoScore.userEmail } });
      if (!user) continue;

      await Score.create({
        userId: user.id,
        category: mongoScore.category,
        score: mongoScore.score || 0,
        gamesPlayed: mongoScore.gamesPlayed || 1,
        correctAnswers: mongoScore.correctAnswers || 0,
        totalAnswers: mongoScore.totalAnswers || 0,
        averageTime: mongoScore.averageTime || 0,
        bestScore: mongoScore.bestScore || mongoScore.score || 0,
        createdAt: mongoScore.createdAt,
        updatedAt: mongoScore.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration du score:`, error.message);
    }
  }
}

async function migrateGameHistory(mongoGameHistory) {
  console.log('Migration de l\'historique des parties...');
  
  for (const mongoGame of mongoGameHistory) {
    try {
      // Vous devrez mapper l'ID utilisateur MongoDB vers l'ID MySQL
      const user = await User.findOne({ where: { email: mongoGame.userEmail } });
      if (!user) continue;

      await GameHistory.create({
        userId: user.id,
        category: mongoGame.category,
        difficulty: mongoGame.difficulty,
        score: mongoGame.finalScore || 0,
        questionsAnswered: mongoGame.questions?.length || 0,
        correctAnswers: mongoGame.questions?.filter(q => q.isCorrect)?.length || 0,
        totalTime: mongoGame.duration || 0,
        averageTimePerQuestion: mongoGame.duration ? mongoGame.duration / (mongoGame.questions?.length || 1) : 0,
        questions: mongoGame.questions || [],
        completed: true,
        createdAt: mongoGame.startTime || mongoGame.createdAt,
        updatedAt: mongoGame.endTime || mongoGame.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration de l'historique:`, error.message);
    }
  }
}

async function migrateBadges(mongoBadges) {
  console.log('Migration des badges...');
  
  for (const mongoBadge of mongoBadges) {
    try {
      await Badge.create({
        name: mongoBadge.name,
        description: mongoBadge.description,
        icon: mongoBadge.icon || mongoBadge.imageUrl,
        color: mongoBadge.color || '#007bff',
        category: mongoBadge.category || 'achievement',
        criteria: mongoBadge.criteria || mongoBadge.rules,
        isActive: mongoBadge.isActive !== false,
        createdAt: mongoBadge.createdAt,
        updatedAt: mongoBadge.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration du badge:`, error.message);
    }
  }
}

async function migrateNotifications(mongoNotifications) {
  console.log('Migration des notifications...');
  
  for (const mongoNotif of mongoNotifications) {
    try {
      // Vous devrez mapper l'ID utilisateur MongoDB vers l'ID MySQL
      const user = await User.findOne({ where: { email: mongoNotif.userEmail } });
      if (!user) continue;

      await Notification.create({
        userId: user.id,
        type: mongoNotif.type,
        title: mongoNotif.title || mongoNotif.content,
        message: mongoNotif.message || mongoNotif.content,
        data: mongoNotif.data || mongoNotif.relatedEntity || {},
        isRead: mongoNotif.read || false,
        isActive: mongoNotif.isActive !== false,
        createdAt: mongoNotif.createdAt,
        updatedAt: mongoNotif.updatedAt
      });
    } catch (error) {
      console.error(`Erreur lors de la migration de la notification:`, error.message);
    }
  }
}

// Fonction principale de migration
async function runMigration() {
  try {
    console.log('Début de la migration...');
    
    // Exemple d'utilisation (à adapter selon vos données MongoDB)
    // const mongoUsers = await getMongoUsers(); // Fonction à implémenter
    // await migrateUsers(mongoUsers);
    
    // const mongoQuestions = await getMongoQuestions(); // Fonction à implémenter
    // await migrateQuestions(mongoQuestions);
    
    // const mongoScores = await getMongoScores(); // Fonction à implémenter
    // await migrateScores(mongoScores);
    
    // const mongoGameHistory = await getMongoGameHistory(); // Fonction à implémenter
    // await migrateGameHistory(mongoGameHistory);
    
    // const mongoBadges = await getMongoBadges(); // Fonction à implémenter
    // await migrateBadges(mongoBadges);
    
    // const mongoNotifications = await getMongoNotifications(); // Fonction à implémenter
    // await migrateNotifications(mongoNotifications);
    
    console.log('Migration terminée avec succès!');
  } catch (error) {
    console.error('Erreur lors de la migration:', error);
  }
}

module.exports = {
  runMigration,
  migrateUsers,
  migrateQuestions,
  migrateScores,
  migrateGameHistory,
  migrateBadges,
  migrateNotifications
}; 