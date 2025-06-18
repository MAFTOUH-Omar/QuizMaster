const Badge = require('../models/Badge');
const User = require('../models/User');
const Notification = require('../models/Notification');

class BadgeService {
  // Vérifier les badges après une partie
  static async checkBadgesAfterGame(userId, gameData) {
    const user = await User.findById(userId);
    const earnedBadges = [];

    // Vérifier les badges de séquence
    if (gameData.consecutiveCorrect >= 5) {
      const streakBadge = await Badge.findOne({
        'rules.type': 'consecutive_correct',
        'rules.value': 5
      });
      if (streakBadge && !user.badges.includes(streakBadge._id)) {
        earnedBadges.push(streakBadge);
      }
    }

    // Vérifier les badges de vitesse
    const fastAnswers = gameData.answers.filter(a => a.timeSpent < 10).length;
    if (fastAnswers >= 3) {
      const speedBadge = await Badge.findOne({
        'rules.type': 'fast_answer',
        'rules.value': 3
      });
      if (speedBadge && !user.badges.includes(speedBadge._id)) {
        earnedBadges.push(speedBadge);
      }
    }

    // Vérifier les badges de maîtrise de catégorie
    const categoryCorrect = gameData.answers.filter(a => 
      a.isCorrect && a.category === gameData.category
    ).length;
    
    if (categoryCorrect >= 8) {
      const masteryBadge = await Badge.findOne({
        'rules.type': 'category_mastery',
        'rules.value': 8,
        'rules.category': gameData.category
      });
      if (masteryBadge && !user.badges.includes(masteryBadge._id)) {
        earnedBadges.push(masteryBadge);
      }
    }

    // Ajouter les badges gagnés à l'utilisateur
    if (earnedBadges.length > 0) {
      user.badges.push(...earnedBadges.map(b => b._id));
      user.xp += earnedBadges.reduce((sum, b) => sum + b.xpReward, 0);
      await user.save();

      // Créer des notifications pour les badges gagnés
      await Promise.all(earnedBadges.map(badge => 
        Notification.create({
          recipient: userId,
          sender: null, // Système
          type: 'badge_earned',
          content: `Félicitations ! Vous avez gagné le badge "${badge.name}"`,
          data: {
            badgeId: badge._id
          }
        })
      ));
    }

    return earnedBadges;
  }

  // Obtenir tous les badges disponibles
  static async getAllBadges() {
    return Badge.find().sort({ rarity: 1, name: 1 });
  }

  // Obtenir les badges d'un utilisateur
  static async getUserBadges(userId) {
    const user = await User.findById(userId).populate('badges');
    return user.badges;
  }

  // Vérifier si un utilisateur a un badge spécifique
  static async hasBadge(userId, badgeId) {
    const user = await User.findById(userId);
    return user.badges.includes(badgeId);
  }
}

module.exports = BadgeService; 