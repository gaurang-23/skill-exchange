// Quick script to verify MySQL credentials in backend/.env.
// Usage: npm run db:check
const { Sequelize } = require('sequelize');
const env = require('../config/env');

const run = async () => {
  // Connect without selecting a database first, so we can tell whether
  // the credentials are wrong or only the database is missing.
  const server = new Sequelize('', env.db.user, env.db.password, {
    host: env.db.host,
    port: env.db.port,
    dialect: 'mysql',
    logging: false,
  });

  try {
    await server.authenticate();
    const [version] = await server.query('SELECT VERSION() AS version');
    console.log(`MySQL server reachable at ${env.db.host}:${env.db.port} (version ${version[0].version})`);

    const [dbs] = await server.query('SHOW DATABASES LIKE ?', { replacements: [env.db.name] });
    if (dbs.length === 0) {
      console.log(`Database "${env.db.name}" does not exist yet.`);
      console.log(`Create it with: CREATE DATABASE ${env.db.name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
      process.exitCode = 1;
    } else {
      console.log(`Database "${env.db.name}" exists.`);
    }
  } catch (error) {
    console.error(`Could not connect to MySQL: ${error.message}`);
    console.error('Check that the MySQL service is running and DB_USER / DB_PASSWORD in backend/.env are correct.');
    process.exitCode = 1;
  } finally {
    await server.close();
  }
};

run();
