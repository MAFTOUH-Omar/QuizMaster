const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Score = sequelize.define('Score', {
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
  score: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  gamesPlayed: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  correctAnswers: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  totalAnswers: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  averageTime: {
    type: DataTypes.FLOAT,
    defaultValue: 0
  },
  bestScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'scores',
  timestamps: true
});

module.exports = Score; 