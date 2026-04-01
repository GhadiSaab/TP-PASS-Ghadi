const { Pool } = require('pg');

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

module.exports = { pool, initDb };
