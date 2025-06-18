const sequelize = require('../config/database');
const User = require('./User');
const Question = require('./Question');
const Score = require('./Score');
const GameHistory = require('./GameHistory');
const Badge = require('./Badge');
const Notification = require('./Notification');

// User associations
User.hasMany(Score, { foreignKey: 'userId', as: 'scores' });
User.hasMany(GameHistory, { foreignKey: 'userId', as: 'gameHistory' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

// Score associations
Score.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// GameHistory associations
GameHistory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Many-to-Many relationship between User and Badge (through a junction table)
const UserBadge = sequelize.define('UserBadge', {
  id: {
    type: require('sequelize').DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: require('sequelize').DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  badgeId: {
    type: require('sequelize').DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'badges',
      key: 'id'
    }
  },
  earnedAt: {
    type: require('sequelize').DataTypes.DATE,
    defaultValue: require('sequelize').DataTypes.NOW
  }
}, {
  tableName: 'user_badges',
  timestamps: false
});

User.belongsToMany(Badge, { through: UserBadge, foreignKey: 'userId', as: 'badges' });
Badge.belongsToMany(User, { through: UserBadge, foreignKey: 'badgeId', as: 'users' });

module.exports = {
  sequelize,
  User,
  Question,
  Score,
  GameHistory,
  Badge,
  Notification,
  UserBadge
}; 