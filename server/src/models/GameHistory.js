const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GameHistory = sequelize.define('GameHistory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    allowNull: false
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  questionsAnswered: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  correctAnswers: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  totalTime: {
    type: DataTypes.INTEGER, // in seconds
    allowNull: false,
    defaultValue: 0
  },
  averageTimePerQuestion: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  questions: {
    type: DataTypes.JSON, // Store question IDs and answers
    defaultValue: []
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'game_history',
  timestamps: true
});

module.exports = GameHistory; 