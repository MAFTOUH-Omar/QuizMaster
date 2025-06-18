const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const NotificationService = require('../services/notificationService');

// Obtenir les notifications de l'utilisateur
router.get('/', auth, async (req, res) => {
  try {
    const { limit, skip, unreadOnly } = req.query;
    const notifications = await NotificationService.getUserNotifications(req.user.id, {
      limit: parseInt(limit),
      skip: parseInt(skip),
      unreadOnly: unreadOnly === 'true'
    });
    res.json(notifications);
  } catch (error) {
    console.error('Erreur lors de la récupération des notifications:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des notifications'
    });
  }
});

// Obtenir le nombre de notifications non lues
router.get('/unread/count', auth, async (req, res) => {
  try {
    const count = await NotificationService.getUnreadCount(req.user.id);
    res.json({ count });
  } catch (error) {
    console.error('Erreur lors du comptage des notifications:', error);
    res.status(500).json({
      message: 'Erreur lors du comptage des notifications'
    });
  }
});

// Marquer une notification comme lue
router.patch('/:notificationId/read', auth, async (req, res) => {
  try {
    const notification = await NotificationService.markAsRead(req.params.notificationId, req.user.id);
    if (!notification) {
      return res.status(404).json({
        message: 'Notification non trouvée'
      });
    }
    res.json(notification);
  } catch (error) {
    console.error('Erreur lors du marquage de la notification:', error);
    res.status(500).json({
      message: 'Erreur lors du marquage de la notification'
    });
  }
});

// Marquer toutes les notifications comme lues
router.patch('/read/all', auth, async (req, res) => {
  try {
    await NotificationService.markAllAsRead(req.user.id);
    res.json({ message: 'Toutes les notifications ont été marquées comme lues' });
  } catch (error) {
    console.error('Erreur lors du marquage des notifications:', error);
    res.status(500).json({
      message: 'Erreur lors du marquage des notifications'
    });
  }
});

// Supprimer une notification
router.delete('/:notificationId', auth, async (req, res) => {
  try {
    const notification = await NotificationService.deleteNotification(req.params.notificationId, req.user.id);
    if (!notification) {
      return res.status(404).json({
        message: 'Notification non trouvée'
      });
    }
    res.json({ message: 'Notification supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la notification:', error);
    res.status(500).json({
      message: 'Erreur lors de la suppression de la notification'
    });
  }
});

// Envoyer un défi
router.post('/challenge', auth, async (req, res) => {
  try {
    const { recipientId, category, difficulty } = req.body;
    const notification = await NotificationService.sendChallenge(
      req.user.id,
      recipientId,
      category,
      difficulty
    );
    res.json(notification);
  } catch (error) {
    console.error('Erreur lors de l\'envoi du défi:', error);
    res.status(500).json({
      message: 'Erreur lors de l\'envoi du défi'
    });
  }
});

// Envoyer une invitation de jeu
router.post('/invite', auth, async (req, res) => {
  try {
    const { recipientId, gameId } = req.body;
    const notification = await NotificationService.sendGameInvitation(
      req.user.id,
      recipientId,
      gameId
    );
    res.json(notification);
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'invitation:', error);
    res.status(500).json({
      message: 'Erreur lors de l\'envoi de l\'invitation'
    });
  }
});

module.exports = router; 