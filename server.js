const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcrypt');
const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = Number(process.env.PORT) || 3000;
const databasePath = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'store.sqlite3');
const validTargets = new Set(['manchester-city', 'real-madrid', 'barcelona', 'store']);
const targetNames = {
  'manchester-city': 'Manchester City Jersey',
  'real-madrid': 'Real Madrid Jersey',
  barcelona: 'FC Barcelona Jersey',
  store: 'Overall shopping experience'
};

if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production.');
}

fs.mkdirSync(path.dirname(databasePath), { recursive: true });
const db = new sqlite3.Database(databasePath);
const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});
app.use(express.json({ limit: '10kb' }));

class SQLiteSessionStore extends session.Store {
  get(sessionId, callback) {
    dbGet('SELECT session_json, expires_at FROM http_sessions WHERE session_id = ?', [sessionId])
      .then(row => {
        if (!row || row.expires_at <= Date.now()) {
          if (row) dbRun('DELETE FROM http_sessions WHERE session_id = ?', [sessionId]).catch(error => console.error(error));
          callback(null, null);
          return;
        }
        callback(null, JSON.parse(row.session_json));
      })
      .catch(callback);
  }

  set(sessionId, sessionData, callback = () => {}) {
    const cookieExpiry = sessionData.cookie && sessionData.cookie.expires
      ? Date.parse(sessionData.cookie.expires)
      : Date.now() + (sessionData.cookie && sessionData.cookie.maxAge || 24 * 60 * 60 * 1000);
    dbRun(
      `INSERT INTO http_sessions (session_id, session_json, expires_at) VALUES (?, ?, ?)
       ON CONFLICT(session_id) DO UPDATE SET session_json = excluded.session_json, expires_at = excluded.expires_at`,
      [sessionId, JSON.stringify(sessionData), cookieExpiry]
    ).then(() => callback()).catch(callback);
  }

  touch(sessionId, sessionData, callback) {
    this.set(sessionId, sessionData, callback);
  }

  destroy(sessionId, callback = () => {}) {
    dbRun('DELETE FROM http_sessions WHERE session_id = ?', [sessionId])
      .then(() => callback())
      .catch(callback);
  }
}

app.use(session({
  name: 'store.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: new SQLiteSessionStore(),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/styles.css', (req, res) => res.sendFile(path.join(__dirname, 'styles.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(__dirname, 'script.js')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use('/video', express.static(path.join(__dirname, 'video')));

function dbRun(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, values, function (error) {
      if (error) reject(error);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, values, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });
}

function dbAll(sql, values = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, values, (error, rows) => {
      if (error) reject(error);
      else resolve(rows);
    });
  });
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function safeUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function requireSignIn(req, res, next) {
  if (!req.session.user) {
    res.status(401).json({ error: 'Please sign in to submit a review.' });
    return;
  }
  next();
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => error ? reject(error) : resolve());
  });
}

app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email = cleanEmail(req.body.email);
  const password = req.body.password;
  if (name.length < 1 || name.length > 80) {
    res.status(400).json({ error: 'Name must be between 1 and 80 characters.' });
    return;
  }
  if (!validEmail(email)) {
    res.status(400).json({ error: 'Enter a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    res.status(400).json({ error: 'Password must be at least 8 characters and no more than 72 bytes.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let result;
  try {
    result = await dbRun(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      res.status(409).json({ error: 'An account with that email already exists.' });
      return;
    }
    throw error;
  }

  const user = { id: result.lastID, name, email };
  await regenerateSession(req);
  req.session.user = user;
  res.status(201).json({ user: safeUser(user) });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const email = cleanEmail(req.body.email);
  const password = req.body.password;
  if (!validEmail(email) || typeof password !== 'string') {
    res.status(400).json({ error: 'Enter a valid email address and password.' });
    return;
  }

  const user = await dbGet(
    'SELECT id, name, email, password_hash FROM users WHERE email = ?',
    [email]
  );
  if (!user || !await bcrypt.compare(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  await regenerateSession(req);
  req.session.user = safeUser(user);
  res.json({ user: req.session.user });
}));

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('store.sid', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });
    res.json({ ok: true });
  });
});

app.get('/api/reviews', asyncRoute(async (req, res) => {
  const target = req.query.target;
  if (target !== undefined && !validTargets.has(target)) {
    res.status(400).json({ error: 'Unknown review category.' });
    return;
  }

  const conditions = target ? 'WHERE r.target_id = ?' : '';
  const values = target ? [target] : [];
  const rows = await dbAll(
    `SELECT r.target_id, r.rating, r.body, r.created_at, u.name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       ${conditions}
       ORDER BY r.created_at DESC
       LIMIT 100`,
    values
  );
  res.json({
    reviews: rows.map(row => ({
      target: row.target_id,
      targetName: targetNames[row.target_id],
      rating: row.rating,
      body: row.body,
      name: row.name,
      createdAt: row.created_at
    }))
  });
}));

app.post('/api/reviews', requireSignIn, asyncRoute(async (req, res) => {
  const { target, rating, body } = req.body;
  const reviewBody = typeof body === 'string' ? body.trim() : '';
  if (typeof target !== 'string' || !validTargets.has(target)) {
    res.status(400).json({ error: 'Choose a valid product or shopping experience.' });
    return;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    res.status(400).json({ error: 'Choose a rating from 1 to 5 stars.' });
    return;
  }
  if (reviewBody.length < 3 || reviewBody.length > 1000) {
    res.status(400).json({ error: 'Review must be between 3 and 1,000 characters.' });
    return;
  }

  try {
    await dbRun(
      'INSERT INTO reviews (user_id, target_id, rating, body) VALUES (?, ?, ?, ?)',
      [req.session.user.id, target, rating, reviewBody]
    );
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      res.status(409).json({ error: 'You have already reviewed this product or experience.' });
      return;
    }
    throw error;
  }
  res.status(201).json({ ok: true });
}));

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body must be valid JSON.' });
    return;
  }
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function initializeDatabase() {
  await dbRun('PRAGMA foreign_keys = ON');
  await dbRun(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await dbRun(`CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id TEXT NOT NULL CHECK (target_id IN ('manchester-city', 'real-madrid', 'barcelona', 'store')),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, target_id)
  )`);
  await dbRun(`CREATE TABLE IF NOT EXISTS http_sessions (
    session_id TEXT PRIMARY KEY,
    session_json TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`);
}

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      const server = app.listen(port, () => {
        console.log(`Football Jersey Store running at http://localhost:${port}`);
      });
      const shutdown = () => {
        server.close(() => db.close(error => {
          if (error) console.error(error);
          process.exit(error ? 1 : 0);
        }));
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch(error => {
      console.error('Failed to initialize the SQLite database.', error);
      process.exitCode = 1;
    });
}

module.exports = { app, initializeDatabase };
