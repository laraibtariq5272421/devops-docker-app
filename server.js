const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function initDb() {
  for (let i = 0; i < 10; i++) {
    try {
      await pool.query(
        'CREATE TABLE IF NOT EXISTS notes (id SERIAL PRIMARY KEY, text TEXT NOT NULL, created_at TIMESTAMP DEFAULT NOW())'
      );
      console.log('Database ready');
      return;
    } catch (err) {
      console.log('Waiting for database...');
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('Database not reachable');
}

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    res.status(500).json({ status: 'database down' });
  }
});

app.get('/notes', async (req, res) => {
  const result = await pool.query('SELECT * FROM notes ORDER BY id');
  res.json(result.rows);
});

app.post('/notes', async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });
  const result = await pool.query(
    'INSERT INTO notes (text) VALUES ($1) RETURNING *',
    [text]
  );
  res.status(201).json(result.rows[0]);
});

app.get('/version', (req, res) => res.json({ version: '2.0' }));
const port = process.env.PORT || 3000;
initDb()
  .then(() => app.listen(port, () => console.log(`App running on port ${port}`)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
