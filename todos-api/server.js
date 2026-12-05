'use strict';
const express = require('express');
const jwt = require('jsonwebtoken');

const port = process.env.TODO_API_PORT || 8082;
const jwtSecret = process.env.JWT_SECRET || 'foo';

const app = express();

// Health check cho CI smoke test và Kubernetes probes (đặt trước middleware JWT)
app.get('/healthz', (req, res) => res.status(200).send('ok'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Middleware JWT thay cho express-jwt@5 cũ
app.use((req, res, next) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'missing token' });
  }
  try {
    req.user = jwt.verify(auth.slice(7), jwtSecret);
    return next();
  } catch (err) {
    return res.status(401).send({ message: 'invalid token' });
  }
});

// Stub an toàn cho tracer và redisClient khi chạy độc lập trên k3s
const tracer = { scoped: (fn) => fn(), id: {} };
const redisClient = { publish: () => {} };
const routes = require('./routes');
routes(app, { tracer, redisClient, logChannel: 'log_channel' });

app.listen(port, () => {
  console.log('todo list RESTful API server started on: ' + port);
});