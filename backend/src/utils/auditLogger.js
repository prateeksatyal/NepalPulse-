const { query } = require('../config/db');

async function logAction({ adminId, action, targetType, targetId, details = {} }) {
  const result = await query(
    `INSERT INTO audit_logs (admin_id, action, target_type, target_id, details)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING *`,
    [adminId, action, targetType, targetId, JSON.stringify(details)]
  );
  return result.rows[0];
}

module.exports = { logAction };
