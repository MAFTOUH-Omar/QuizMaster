const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  // Créer une notification
  static async createNotification(data) {
    return Notification.create(data);
  }

  // Obtenir les notifications d'un utilisateur
  static async getUserNotifications(userId, { limit = 20, skip = 0, unreadOnly = false } = {}) {
    const query = { recipient: userId };
    if (unreadOnly) {
      query.read = false;
    }

    return Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('sender', 'username avatar')
      .populate('data.badgeId')
      .populate('data.gameId');
  }

  // Marquer une notification comme lue
  static async markAsRead(notificationId, userId) {
    return Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: true },
      { new: true }
    );
  }

  // Marquer toutes les notifications comme lues
  static async markAllAsRead(userId) {
    return Notification.updateMany(
      { recipient: userId, read: false },
      { read: true }
    );
  }

  // Supprimer une notification
  static async deleteNotification(notificationId, userId) {
    return Notification.findOneAndDelete({
      _id: notificationId,
      recipient: userId
    });
  }

  // Envoyer un défi
  static async sendChallenge(senderId, recipientId, category, difficulty) {
    const sender = await User.findById(senderId);
    return Notification.create({
      recipient: recipientId,
      sender: senderId,
      type: 'challenge',
      content: `${sender.username} vous défie dans la catégorie ${category} (${difficulty}) !`,
      data: {
        category,
        difficulty
      },
      actionRequired: true
    });
  }

  // Envoyer une invitation de jeu
  static async sendGameInvitation(senderId, recipientId, gameId) {
    const sender = await User.findById(senderId);
    return Notification.create({
      recipient: recipientId,
      sender: senderId,
      type: 'game_invitation',
      content: `${sender.username} vous invite à jouer une partie !`,
      data: {
        gameId
      },
      actionRequired: true
    });
  }

  // Obtenir le nombre de notifications non lues
  static async getUnreadCount(userId) {
    return Notification.countDocuments({
      recipient: userId,
      read: false
    });
  }
}

module.exports = NotificationService; 