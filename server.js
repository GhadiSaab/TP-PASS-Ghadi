require('dotenv').config();

// Force unbuffered stdout/stderr so logs appear immediately in Clever Cloud
process.stdout._handle && (process.stdout._handle.setBlocking(true));
process.stderr._handle && (process.stderr._handle.setBlocking(true));
const app = require('./app');
const { initDb } = require('./db');

const PORT = process.env.PORT || 3000;

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[${process.env.APP_NAME || 'app'}] listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
