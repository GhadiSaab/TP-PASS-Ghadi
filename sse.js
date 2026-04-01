// In-memory set of SSE response objects
const clients = new Set();

function addClient(res) {
  clients.add(res);
  res.on('close', () => clients.delete(res));
}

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

function clientCount() {
  return clients.size;
}

module.exports = { addClient, broadcast, clientCount };
