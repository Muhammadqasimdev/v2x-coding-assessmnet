const express = require('express');
const cors = require('cors');
const trafficRoutes = require('./routes/traffic');
const errorHandler = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/traffic', trafficRoutes);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
