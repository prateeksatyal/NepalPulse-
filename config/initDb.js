require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('NepalPulse PostgreSQL tables initialized successfully.');
}

initDatabase()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
