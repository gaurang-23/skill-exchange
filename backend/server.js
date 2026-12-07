const app = require('./app');
const env = require('./config/env');
const { sequelize } = require('./models');
const { APP_NAME } = require('./utils/constants');

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log(`[db] Connected to MySQL database "${env.db.name}" on ${env.db.host}:${env.db.port}`);
  } catch (error) {
    // We still start the server so the health endpoint can report the problem,
    // but every database-backed endpoint will fail until MySQL is reachable.
    console.error(`[db] Could not connect to MySQL: ${error.message}`);
    console.error('[db] Check that MySQL is running and backend/.env has the correct credentials.');
  }

  app.listen(env.port, () => {
    console.log(`[server] ${APP_NAME} API running at http://localhost:${env.port}/api/v1`);
  });
};

startServer();
