import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schemaSql);

  const auditPath = path.join(__dirname, 'audit_logs.sql');
  if (fs.existsSync(auditPath)) {
    const auditSql = fs.readFileSync(auditPath, 'utf8');
    await pool.query(auditSql);
  }

  console.log('NepalPulse PostgreSQL tables initialized successfully.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initDatabase()
    .then(() => pool.end())
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}
