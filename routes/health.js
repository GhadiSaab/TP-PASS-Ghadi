const { Router } = require('express');
const { pool } = require('../db');

const router = Router();

router.get('/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      app: process.env.APP_NAME || '',
      database: 'connected',
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      app: process.env.APP_NAME || '',
      database: 'disconnected',
    });
  }
});

module.exports = router;
