const { Pool, Client } = require('pg');

const pool = new Pool({
  connectionString: process.env.POSTGRESQL_ADDON_URI,
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id          SERIAL PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT,
      due_date    DATE,
      status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

// Dedicated client for LISTEN/NOTIFY — must not be returned to the pool
async function createListenClient(onNotify) {
  const client = new Client({
    connectionString: process.env.POSTGRESQL_ADDON_URI,
  });
  await client.connect();
  await client.query('LISTEN todo_alerts');
  client.on('notification', (msg) => {
    try {
      onNotify(JSON.parse(msg.payload));
    } catch (_) {}
  });
  // Reconnect on unexpected disconnect
  client.on('error', async () => {
    try { await client.end(); } catch (_) {}
    setTimeout(() => createListenClient(onNotify), 3000);
  });
  return client;
}

module.exports = { pool, initDb, createListenClient };
