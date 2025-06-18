/api/users
    GET / - Liste tous les utilisateurs (Admin)
    GET /profile - Profil de l'utilisateur connecté
    PUT /profile - Mettre à jour le profil
    PUT /change-password - Changer le mot de passe
    GET /stats - Statistiques de l'utilisateur
    DELETE /profile - Supprimer le compte

/api/auth
    POST /register - Inscription
    POST /login - Connexion
    GET /me - Profil utilisateur

/api/questions (Admin)
    POST / - Créer une question
    GET / - Liste des questions
    GET /:id - Détails d'une question
    PUT /:id - Modifier une question
    DELETE /:id - Supprimer une question
    PATCH /:id/toggle - Activer/désactiver une question

/api/quiz
    POST /start - Démarrer un quiz
    POST /:gameId/submit - Soumettre les réponses
    GET /leaderboard/:category - Classement par catégorie
    GET /history - Historique des parties

/api/badges
    POST / - Créer un badge (Admin)
    GET / - Liste des badges
    GET /my-badges - Badges de l'utilisateur
    POST /check-awards - Vérifier les nouveaux badges

/api/notifications
    GET / - Liste des notifications
    PATCH /:id/read - Marquer comme lu
    PATCH /read-all - Tout marquer comme lu
    DELETE /:id - Supprimer une notification
    GET /unread-count - Nombre de notifications non lues