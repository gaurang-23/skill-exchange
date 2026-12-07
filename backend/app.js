const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const env = require('./config/env');
const apiRoutes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// --- Security and parsing middleware ---
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging in the terminal during development
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// --- API routes (versioned) ---
app.use('/api/v1', apiLimiter, apiRoutes);

// --- 404 and error handling (must be registered last) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;
