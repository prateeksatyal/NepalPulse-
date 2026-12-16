const { query } = require('../config/db');

async function createUser({ fullName, email, passwordHash, phone = null, district = null }) {
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, phone, district)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, phone, district, role, trust_score, created_at`,
    [fullName, email.toLowerCase(), passwordHash, phone, district]
  );
  return result.rows[0];
}

async function findUserByEmail(email) {
  const result = await query(
    `SELECT id, full_name, email, password_hash, phone, district, role, trust_score, created_at
     FROM users
     WHERE email = $1`,
    [email.toLowerCase()]
  );
  return result.rows[0] || null;
}

async function findUserById(id) {
  const result = await query(
    `SELECT id, full_name, email, phone, district, role, trust_score, created_at
     FROM users
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function updateUserProfile(id, { fullName, phone, district }) {
  const result = await query(
    `UPDATE users
     SET full_name = $1, phone = $2, district = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING id, full_name, email, phone, district, role, trust_score, updated_at`,
    [fullName, phone, district, id]
  );
  return result.rows[0] || null;
}

async function updateUserPassword(id, passwordHash) {
  await query(
    `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
    [passwordHash, id]
  );
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserProfile,
  updateUserPassword
};
