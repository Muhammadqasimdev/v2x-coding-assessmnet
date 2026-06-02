require('dotenv').config();

const createApp = require('./app');
const { initDb } = require('./db');

const PORT = process.env.PORT || 3001;

async function waitForDb(retries = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await initDb();
      return;
    } catch (err) {
      if (attempt === retries) {
        throw err;
      }
      console.log(`Database not ready (attempt ${attempt}/${retries}), retrying...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function start() {
  await waitForDb();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
