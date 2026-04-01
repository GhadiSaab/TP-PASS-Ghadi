const express = require('express');
const morgan = require('morgan');
const todosRouter = require('./routes/todos');
const healthRouter = require('./routes/health');

const app = express();

app.use(morgan('combined'));
app.use(express.json());

app.use(healthRouter);
app.use(todosRouter);

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
