// Database settings used by both the app (models/index.js) and sequelize-cli
// (migrations and seeders). The same values are reused for every environment
// because the project only runs against a local MySQL server.
const env = require('./env');

const base = {
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  logging: env.db.logging ? console.log : false,
  timezone: '+05:30', // store and read DATETIME values in Indian Standard Time
  define: {
    underscored: true, // createdAt -> created_at in the database
    timestamps: true,
  },
  seederStorage: 'sequelize', // remember which seeders already ran (SequelizeData table)
};

module.exports = {
  development: base,
  test: base,
  production: base,
};
