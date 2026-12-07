// Loads every Sequelize model, then sets up their associations.
// Models are listed explicitly (instead of reading the folder dynamically)
// so it is easy to see which tables exist.
const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, dbConfig);

const db = {
  City: require('./City')(sequelize),
  Locality: require('./Locality')(sequelize),
  User: require('./User')(sequelize),
  UserProfile: require('./UserProfile')(sequelize),
  SkillCategory: require('./SkillCategory')(sequelize),
  SkillListing: require('./SkillListing')(sequelize),
  WantedSkill: require('./WantedSkill')(sequelize),
  ExchangeRequest: require('./ExchangeRequest')(sequelize),
  ExchangeSession: require('./ExchangeSession')(sequelize),
  Message: require('./Message')(sequelize),
  Review: require('./Review')(sequelize),
  Notification: require('./Notification')(sequelize),
  Report: require('./Report')(sequelize),
};

// Each model defines its own relationships in a static associate() method
Object.values(db).forEach((model) => {
  if (typeof model.associate === 'function') model.associate(db);
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
