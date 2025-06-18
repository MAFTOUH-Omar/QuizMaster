const { User, Question, Badge } = require('../models');
const bcrypt = require('bcryptjs');

/**
 * Script pour initialiser la base de données avec des données de test
 */

async function seedUsers() {
  console.log('Création des utilisateurs de test...');
  
  const users = [
    {
      username: 'admin',
      email: 'admin@quizmaster.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin'
    },
    {
      username: 'player1',
      email: 'player1@quizmaster.com',
      password: await bcrypt.hash('player123', 10),
      role: 'player'
    },
    {
      username: 'player2',
      email: 'player2@quizmaster.com',
      password: await bcrypt.hash('player123', 10),
      role: 'player'
    }
  ];

  for (const userData of users) {
    try {
      await User.create(userData);
      console.log(`Utilisateur créé: ${userData.username}`);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        console.log(`Utilisateur ${userData.username} existe déjà`);
      } else {
        console.error(`Erreur lors de la création de l'utilisateur ${userData.username}:`, error.message);
      }
    }
  }
}

async function seedQuestions() {
  console.log('Création des questions de test...');
  
  const questions = [
    {
      text: 'Quelle est la capitale de la France?',
      category: 'geography',
      difficulty: 'easy',
      options: ['Londres', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 'Paris',
      points: 10
    },
    {
      text: 'Quel est le plus grand océan du monde?',
      category: 'geography',
      difficulty: 'easy',
      options: ['Atlantique', 'Pacifique', 'Indien', 'Arctique'],
      correctAnswer: 'Pacifique',
      points: 10
    },
    {
      text: 'En quelle année a eu lieu la Révolution française?',
      category: 'history',
      difficulty: 'medium',
      options: ['1789', '1799', '1769', '1779'],
      correctAnswer: '1789',
      points: 15
    },
    {
      text: 'Quel est le symbole chimique de l\'or?',
      category: 'science',
      difficulty: 'easy',
      options: ['Au', 'Ag', 'Fe', 'Cu'],
      correctAnswer: 'Au',
      points: 10
    },
    {
      text: 'Quel est le nom du premier président des États-Unis?',
      category: 'history',
      difficulty: 'easy',
      options: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'],
      correctAnswer: 'George Washington',
      points: 10
    },
    {
      text: 'Quel est le plus grand désert du monde?',
      category: 'geography',
      difficulty: 'medium',
      options: ['Sahara', 'Antarctique', 'Gobi', 'Kalahari'],
      correctAnswer: 'Antarctique',
      points: 15
    },
    {
      text: 'Quel est le nom de la plus grande planète du système solaire?',
      category: 'science',
      difficulty: 'easy',
      options: ['Mars', 'Vénus', 'Jupiter', 'Saturne'],
      correctAnswer: 'Jupiter',
      points: 10
    },
    {
      text: 'Quel est le sport national du Japon?',
      category: 'sports',
      difficulty: 'medium',
      options: ['Baseball', 'Sumo', 'Football', 'Tennis'],
      correctAnswer: 'Sumo',
      points: 15
    },
    {
      text: 'Quel est le nom du créateur de Facebook?',
      category: 'general',
      difficulty: 'easy',
      options: ['Bill Gates', 'Mark Zuckerberg', 'Steve Jobs', 'Elon Musk'],
      correctAnswer: 'Mark Zuckerberg',
      points: 10
    },
    {
      text: 'Quel est le nom de la plus haute montagne du monde?',
      category: 'geography',
      difficulty: 'easy',
      options: ['K2', 'Mont Blanc', 'Everest', 'Kilimandjaro'],
      correctAnswer: 'Everest',
      points: 10
    }
  ];

  for (const questionData of questions) {
    try {
      await Question.create(questionData);
      console.log(`Question créée: ${questionData.text.substring(0, 30)}...`);
    } catch (error) {
      console.error(`Erreur lors de la création de la question:`, error.message);
    }
  }
}

async function seedBadges() {
  console.log('Création des badges de test...');
  
  const badges = [
    {
      name: 'Premier Pas',
      description: 'Complétez votre première partie de quiz',
      icon: '🎯',
      color: '#28a745',
      category: 'achievement',
      criteria: {
        type: 'gamesPlayed',
        value: 1
      }
    },
    {
      name: 'Expert Géographe',
      description: 'Obtenez un score de 100 points en géographie',
      icon: '🌍',
      color: '#17a2b8',
      category: 'mastery',
      criteria: {
        type: 'categoryMastery',
        category: 'geography',
        value: 100
      }
    },
    {
      name: 'Historien',
      description: 'Obtenez un score de 100 points en histoire',
      icon: '📚',
      color: '#ffc107',
      category: 'mastery',
      criteria: {
        type: 'categoryMastery',
        category: 'history',
        value: 100
      }
    },
    {
      name: 'Scientifique',
      description: 'Obtenez un score de 100 points en sciences',
      icon: '🔬',
      color: '#dc3545',
      category: 'mastery',
      criteria: {
        type: 'categoryMastery',
        category: 'science',
        value: 100
      }
    },
    {
      name: 'Rapide',
      description: 'Répondez à 5 questions en moins de 30 secondes chacune',
      icon: '⚡',
      color: '#fd7e14',
      category: 'speed',
      criteria: {
        type: 'fastAnswers',
        value: 5,
        timeLimit: 30
      }
    }
  ];

  for (const badgeData of badges) {
    try {
      await Badge.create(badgeData);
      console.log(`Badge créé: ${badgeData.name}`);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        console.log(`Badge ${badgeData.name} existe déjà`);
      } else {
        console.error(`Erreur lors de la création du badge ${badgeData.name}:`, error.message);
      }
    }
  }
}

async function runSeed() {
  try {
    console.log('Début de l\'initialisation de la base de données...');
    
    await seedUsers();
    await seedQuestions();
    await seedBadges();
    
    console.log('Initialisation terminée avec succès!');
    console.log('\nComptes de test créés:');
    console.log('- Admin: admin@quizmaster.com / admin123');
    console.log('- Player 1: player1@quizmaster.com / player123');
    console.log('- Player 2: player2@quizmaster.com / player123');
  } catch (error) {
    console.error('Erreur lors de l\'initialisation:', error);
  }
}

module.exports = {
  runSeed,
  seedUsers,
  seedQuestions,
  seedBadges
}; 