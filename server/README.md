# QuizMaster Server

Serveur backend pour l'application QuizMaster utilisant Node.js, Express et MySQL avec Sequelize.

## Prérequis

- Node.js (version 14 ou supérieure)
- MySQL (version 5.7 ou supérieure)
- npm ou yarn

## Installation

1. **Installer les dépendances :**
   ```bash
   npm install
   ```

2. **Configurer la base de données MySQL :**
   - Créer une base de données MySQL nommée `quizmaster`
   - Créer un utilisateur MySQL avec les privilèges appropriés

3. **Configurer les variables d'environnement :**
   Créer un fichier `.env` à la racine du projet avec les variables suivantes :
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d

   # MySQL Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=quizmaster
   DB_USER=root
   DB_PASSWORD=your_password
   ```

## Démarrage

1. **Mode développement :**
   ```bash
   npm run dev
   ```

2. **Mode production :**
   ```bash
   npm start
   ```

Le serveur sera accessible sur `http://localhost:5000`

## Structure de la base de données

Le serveur utilise Sequelize pour gérer automatiquement la création des tables :

- `users` - Utilisateurs de l'application
- `questions` - Questions du quiz
- `scores` - Scores des utilisateurs par catégorie
- `game_history` - Historique des parties
- `badges` - Badges disponibles
- `user_badges` - Association utilisateurs-badges
- `notifications` - Notifications des utilisateurs

## API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Utilisateurs
- `GET /api/users` - Liste des utilisateurs (admin)
- `GET /api/users/profile` - Profil utilisateur
- `PUT /api/users/profile` - Mise à jour du profil
- `PUT /api/users/change-password` - Changement de mot de passe
- `GET /api/users/stats` - Statistiques utilisateur

### Questions
- `POST /api/questions` - Créer une question (admin)
- `GET /api/questions` - Liste des questions (admin)
- `GET /api/questions/:id` - Détails d'une question (admin)
- `PUT /api/questions/:id` - Modifier une question (admin)
- `DELETE /api/questions/:id` - Supprimer une question (admin)

### Quiz
- `POST /api/quiz/start` - Démarrer un quiz
- `POST /api/quiz/:gameId/submit` - Soumettre les réponses
- `GET /api/quiz/leaderboard/:category` - Classement par catégorie
- `GET /api/quiz/history` - Historique des parties

### Badges
- `POST /api/badges` - Créer un badge (admin)
- `GET /api/badges` - Liste des badges
- `GET /api/badges/my-badges` - Badges de l'utilisateur
- `PUT /api/badges/:id` - Modifier un badge (admin)
- `DELETE /api/badges/:id` - Supprimer un badge (admin)
- `POST /api/badges/check-awards` - Vérifier les badges à attribuer

### Notifications
- `GET /api/notifications` - Notifications de l'utilisateur
- `PATCH /api/notifications/:id/read` - Marquer comme lu
- `PATCH /api/notifications/read-all` - Tout marquer comme lu
- `DELETE /api/notifications/:id` - Supprimer une notification
- `DELETE /api/notifications/delete-all` - Supprimer toutes les notifications
- `GET /api/notifications/unread-count` - Nombre de notifications non lues

## Migration depuis MongoDB

Si vous migrez depuis MongoDB, assurez-vous de :

1. Sauvegarder vos données MongoDB
2. Créer les tables MySQL avec Sequelize
3. Migrer les données vers MySQL
4. Mettre à jour les configurations de connexion

## Support

Pour toute question ou problème, consultez la documentation ou contactez l'équipe de développement. 