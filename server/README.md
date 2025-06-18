# QuizMaster Server

Backend server for the QuizMaster application.

## Installation

```bash
npm install
```

## Configuration

1. Copiez le fichier `env.example` vers `.env`
2. Configurez vos variables d'environnement dans le fichier `.env`

## Scripts disponibles

### Démarrage du serveur
```bash
npm start          # Démarre le serveur en mode développement avec nodemon
npm run dev        # Alias pour npm start
```

### Base de données

#### Seeder (données de test)
```bash
npm run seed       # Exécute le seeder complet (utilisateurs, questions, badges)
npm run seed:users # Seulement les utilisateurs de test
npm run seed:questions # Seulement les questions de test
npm run seed:badges # Seulement les badges de test
```

#### Migration
```bash
npm run migrate    # Exécute les migrations de base de données
```

## Comptes de test créés par le seeder

Après avoir exécuté `npm run seed`, les comptes suivants sont disponibles :

- **Admin**: `admin@quizmaster.com` / `admin123`
- **Player 1**: `player1@quizmaster.com` / `player123`
- **Player 2**: `player2@quizmaster.com` / `player123`

## Structure du projet

```
src/
├── config/          # Configuration de la base de données
├── middleware/      # Middleware Express
├── models/          # Modèles Sequelize
├── routes/          # Routes API
├── services/        # Services métier
├── utils/           # Utilitaires (seeder, migrations)
└── index.js         # Point d'entrée de l'application
```

## API Endpoints

Consultez le fichier `docs/routes.md` pour la documentation complète des endpoints API. 