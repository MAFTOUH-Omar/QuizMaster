// Copy this file to .env and update the values
module.exports = {
  // Server Configuration
  PORT: 5000,
  NODE_ENV: 'development',

  // JWT Configuration
  JWT_SECRET: 'your-super-secret-jwt-key-change-this-in-production',
  JWT_EXPIRES_IN: '7d',

  // MySQL Database Configuration
  DB_HOST: 'localhost',
  DB_PORT: 3306,
  DB_NAME: 'quizmaster',
  DB_USER: 'root',
  DB_PASSWORD: '',

  // Optional: Database URL (alternative to individual config)
  // DATABASE_URL: 'mysql://username:password@localhost:3306/quizmaster'
}; 