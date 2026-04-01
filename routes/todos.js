const { Router } = require('express');
const { pool } = require('../db');
const { addClient, publish, clientCount } = require('../sse');

const router = Router();

// GET /todos/overdue — must come before /todos/:id
router.get('/todos/overdue', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM todos WHERE status = 'pending' AND due_date < CURRENT_DATE ORDER BY due_date`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /todos
router.get('/todos', async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM todos';
    const params = [];
    if (status === 'pending' || status === 'done') {
      query += ' WHERE status = $1';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /todos
router.post('/todos', async (req, res, next) => {
  try {
    const { title, description, due_date } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'title is required and must not be empty' });
    }
    const result = await pool.query(
      `INSERT INTO todos (title, description, due_date)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title.trim(), description ?? null, due_date ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /todos/:id
router.patch('/todos/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = ['title', 'description', 'due_date', 'status'];
    const updates = [];
    const params = [];

    for (const field of fields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (field === 'title' && (!req.body.title || !req.body.title.trim())) {
          return res.status(400).json({ error: 'title must not be empty' });
        }
        if (field === 'status' && !['pending', 'done'].includes(req.body.status)) {
          return res.status(400).json({ error: 'status must be pending or done' });
        }
        params.push(field === 'title' ? req.body.title.trim() : req.body[field]);
        updates.push(`${field} = $${params.length}`);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    params.push(id);
    const result = await pool.query(
      `UPDATE todos SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /todos/:id
router.delete('/todos/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// POST /todos/:id/notify
router.post('/todos/:id/notify', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM todos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    await publish(result.rows[0]);
    res.json({ message: 'Alerte envoyée', listeners: clientCount() });
  } catch (err) {
    next(err);
  }
});

// GET /alerts — SSE stream
router.get('/alerts', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  addClient(res);

  const ping = setInterval(() => {
    res.write('event: ping\ndata: {}\n\n');
  }, 30000);

  req.on('close', () => clearInterval(ping));
});

module.exports = router;
