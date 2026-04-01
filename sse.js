const { pool } = require('./db');

// In-memory set of SSE response objects for this instance
const clients = new Set();

function addClient(res) {
  clients.add(res);
  res.on('close', () => clients.delete(res));
}

// Broadcast to all SSE clients connected to THIS instance
function broadcast(todo) {
  const payload = JSON.stringify({
    id: todo.id,
    title: todo.title,
    status: todo.status,
    due_date: todo.due_date,
  });
  for (const res of clients) {
    res.write(`event: todo_alert\ndata: ${payload}\n\n`);
  }
}

// Publish via PostgreSQL NOTIFY so ALL instances receive and broadcast
async function publish(todo) {
  const payload = JSON.stringify({
    id: todo.id,
    title: todo.title,
    status: todo.status,
    due_date: todo.due_date,
  });
  await pool.query(`SELECT pg_notify('todo_alerts', $1)`, [payload]);
}

function clientCount() {
  return clients.size;
}

module.exports = { addClient, broadcast, publish, clientCount };
