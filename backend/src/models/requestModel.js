import { pool, query } from '../config/db.js';

export async function createRequestWithItemsAndEvidence({
  requesterId,
  title,
  category,
  urgency = 'Medium',
  location,
  description,
  contactPhone,
  items = [],
  evidenceFiles = []
}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const reqRes = await client.query(
      `INSERT INTO donation_requests (requester_id, title, category, urgency, location, description, contact_phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [requesterId, title, category, urgency, location, description, contactPhone]
    );
    const requestRow = reqRes.rows[0];

    const insertedItems = [];
    for (const item of items) {
      const itemRes = await client.query(
        `INSERT INTO request_items (request_id, item_name, quantity_needed, unit)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [requestRow.id, item.itemName, Number(item.quantity), item.unit || 'pieces']
      );
      insertedItems.push(itemRes.rows[0]);
    }

    const insertedEvidence = [];
    for (const file of evidenceFiles) {
      const evRes = await client.query(
        `INSERT INTO request_evidence (request_id, file_name, file_path, mime_type, file_size_bytes)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [requestRow.id, file.originalname, file.path, file.mimetype, file.size]
      );
      insertedEvidence.push(evRes.rows[0]);
    }

    await client.query('COMMIT');
    return { ...requestRow, items: insertedItems, evidence: insertedEvidence };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getApprovedRequests({ category, location, search }) {
  const params = [];
  const conditions = [`dr.status = 'approved'`];

  if (category && category.toLowerCase() !== 'all') {
    params.push(category);
    conditions.push(`LOWER(dr.category) = LOWER($${params.length})`);
  }

  if (location) {
    params.push(`%${location}%`);
    conditions.push(`dr.location ILIKE $${params.length}`);
  }

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(dr.title ILIKE $${params.length} OR dr.location ILIKE $${params.length} OR dr.description ILIKE $${params.length})`);
  }

  const sql = `
    SELECT dr.id, dr.title, dr.category, dr.urgency, dr.location, dr.description, dr.status, dr.created_at,
           u.full_name AS requester_name,
           COALESCE(
             json_agg(
               json_build_object(
                 'id', ri.id,
                 'item_name', ri.item_name,
                 'quantity_needed', ri.quantity_needed,
                 'quantity_reserved', ri.quantity_reserved,
                 'quantity_fulfilled', ri.quantity_fulfilled,
                 'unit', ri.unit
               ) ORDER BY ri.id
             ) FILTER (WHERE ri.id IS NOT NULL),
             '[]'
           ) AS items
    FROM donation_requests dr
    JOIN users u ON u.id = dr.requester_id
    LEFT JOIN request_items ri ON ri.request_id = dr.id
    WHERE ${conditions.join(' AND ')}
    GROUP BY dr.id, u.full_name
    ORDER BY dr.created_at DESC
  `;
  const result = await query(sql, params);
  return result.rows;
}

export async function getRequestById(id) {
  const reqRes = await query(
    `SELECT dr.*, u.full_name AS requester_name
     FROM donation_requests dr
     JOIN users u ON u.id = dr.requester_id
     WHERE dr.id = $1`,
    [id]
  );
  const requestRow = reqRes.rows[0];
  if (!requestRow) return null;

  const itemsRes = await query(`SELECT * FROM request_items WHERE request_id = $1 ORDER BY id`, [id]);
  const evRes = await query(`SELECT id, file_name, mime_type, uploaded_at FROM request_evidence WHERE request_id = $1`, [id]);

  return { ...requestRow, items: itemsRes.rows, evidence: evRes.rows };
}

export async function getRequestsByUserId(userId) {
  const result = await query(
    `SELECT dr.*,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', ri.id,
                  'item_name', ri.item_name,
                  'quantity_needed', ri.quantity_needed,
                  'quantity_reserved', ri.quantity_reserved,
                  'quantity_fulfilled', ri.quantity_fulfilled,
                  'unit', ri.unit
                ) ORDER BY ri.id
              ) FILTER (WHERE ri.id IS NOT NULL),
              '[]'
            ) AS items
     FROM donation_requests dr
     LEFT JOIN request_items ri ON ri.request_id = dr.id
     WHERE dr.requester_id = $1
     GROUP BY dr.id
     ORDER BY dr.created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function updateRequestDetails(id, requesterId, { title, category, urgency, location, description, contactPhone }) {
  const result = await query(
    `UPDATE donation_requests
     SET title = $1, category = $2, urgency = $3, location = $4, description = $5, contact_phone = $6, updated_at = NOW()
     WHERE id = $7 AND requester_id = $8
     RETURNING *`,
    [title, category, urgency, location, description, contactPhone, id, requesterId]
  );
  return result.rows[0] || null;
}

export async function closeRequestEarly(id, requesterId) {
  const result = await query(
    `UPDATE donation_requests
     SET status = 'closed', updated_at = NOW()
     WHERE id = $1 AND requester_id = $2
     RETURNING *`,
    [id, requesterId]
  );
  return result.rows[0] || null;
}
