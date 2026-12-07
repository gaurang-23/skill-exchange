const { sequelize } = require('../models');
const env = require('../config/env');

// Tries a simple query against MySQL and reports the result.
const checkDatabase = async () => {
  try {
    await sequelize.authenticate();
    const [rows] = await sequelize.query('SELECT VERSION() AS version');
    return { connected: true, name: env.db.name, version: rows[0].version };
  } catch (error) {
    return { connected: false, name: env.db.name, error: error.message };
  }
};

module.exports = { checkDatabase };
