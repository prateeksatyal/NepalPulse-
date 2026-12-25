import { pool } from '../config/db.js';

/**
 * Atomically reserves physical items for an approved donation request
 * using SELECT ... FOR UPDATE row locking and sets a 3-day delivery deadline.
 */
export async function createDonation({ donorId, requestId, items }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const reqRes = await client.query(
      `SELECT id, requester_id, status
       FROM donation_requests
       WHERE id = $1
       FOR UPDATE`,
      [requestId]
    );
    const requestRow = reqRes.rows[0];
    if (!requestRow) {
      const err = new Error('Donation request not found.');
      err.statusCode = 404;
      throw err;
    }
    if (requestRow.status !== 'approved') {
      const err = new Error('Only approved donation requests can receive pledges.');
      err.statusCode = 400;
      throw err;
    }
    if (requestRow.requester_id === donorId) {
      const err = new Error('You cannot donate to your own request.');
      err.statusCode = 400;
      throw err;
    }

    const validatedItems = [];
    for (const item of items) {
      const requestItemId = Number(item.requestItemId);
      const quantityPledged = Number(item.quantityPledged);
      if (!Number.isInteger(requestItemId) || requestItemId <= 0 || !Number.isInteger(quantityPledged) || quantityPledged <= 0) {
        const err = new Error('Each pledged item requires a valid requestItemId and positive integer quantityPledged.');
        err.statusCode = 400;
        throw err;
      }

      const itemRes = await client.query(
        `SELECT id, item_name, quantity_needed, quantity_reserved, quantity_fulfilled
         FROM request_items
         WHERE id = $1 AND request_id = $2
         FOR UPDATE`,
        [requestItemId, requestId]
      );
      const itemRow = itemRes.rows[0];
      if (!itemRow) {
        const err = new Error(`Request item #${requestItemId} does not belong to request #${requestId}.`);
        err.statusCode = 404;
        throw err;
      }

      const available = itemRow.quantity_needed - itemRow.quantity_reserved - itemRow.quantity_fulfilled;
      if (quantityPledged > available) {
        const err = new Error(`Only ${available} remaining for "${itemRow.item_name}".`);
        err.statusCode = 400;
        throw err;
      }

      validatedItems.push({ requestItemId, quantityPledged });
    }

    const donRes = await client.query(
      `INSERT INTO donations (request_id, donor_id, status, deadline_at)
       VALUES ($1, $2, 'pending_delivery', NOW() + INTERVAL '3 days')
       RETURNING *`,
      [requestId, donorId]
    );
    const donation = donRes.rows[0];

    const insertedItems = [];
    for (const v of validatedItems) {
      const diRes = await client.query(
        `INSERT INTO donation_items (donation_id, request_item_id, quantity_pledged)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [donation.id, v.requestItemId, v.quantityPledged]
      );
      insertedItems.push(diRes.rows[0]);

      await client.query(
        `UPDATE request_items
         SET quantity_reserved = quantity_reserved + $1
         WHERE id = $2`,
        [v.quantityPledged, v.requestItemId]
      );
    }

    await client.query('COMMIT');
    return { ...donation, items: insertedItems };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Lists donations pledged by the authenticated donor along with item breakdown
 * and remaining hours until the 3-day delivery deadline.
 */
export async function getDonationsByDonor(donorId) {
  const donRes = await pool.query(
    `SELECT d.*, dr.title AS request_title, dr.location AS request_location,
            u.full_name AS recipient_name,
            GREATEST(0, EXTRACT(EPOCH FROM (d.deadline_at - NOW())) / 3600)::INTEGER AS hours_remaining
     FROM donations d
     JOIN donation_requests dr ON dr.id = d.request_id
     JOIN users u ON u.id = dr.requester_id
     WHERE d.donor_id = $1
     ORDER BY d.created_at DESC`,
    [donorId]
  );

  const donations = [];
  for (const row of donRes.rows) {
    const itemsRes = await pool.query(
      `SELECT di.id, di.request_item_id, di.quantity_pledged, di.quantity_received,
              ri.item_name, ri.unit
       FROM donation_items di
       JOIN request_items ri ON ri.id = di.request_item_id
       WHERE di.donation_id = $1
       ORDER BY di.id`,
      [row.id]
    );
    donations.push({ ...row, items: itemsRes.rows });
  }
  return donations;
}

/**
 * Atomically cancels a pending_delivery donation owned by donorId
 * and restores quantity_reserved on request_items.
 */
export async function cancelDonation({ donationId, donorId }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const donRes = await client.query(
      `SELECT id, donor_id, status
       FROM donations
       WHERE id = $1
       FOR UPDATE`,
      [donationId]
    );
    const donation = donRes.rows[0];
    if (!donation) {
      const err = new Error('Donation not found.');
      err.statusCode = 404;
      throw err;
    }
    if (donation.donor_id !== donorId) {
      const err = new Error('Forbidden: you can only cancel your own donation.');
      err.statusCode = 403;
      throw err;
    }
    if (donation.status !== 'pending_delivery') {
      const err = new Error('Only pending_delivery donations can be cancelled.');
      err.statusCode = 400;
      throw err;
    }

    const itemsRes = await client.query(
      `SELECT request_item_id, quantity_pledged
       FROM donation_items
       WHERE donation_id = $1`,
      [donationId]
    );

    for (const item of itemsRes.rows) {
      await client.query(
        `UPDATE request_items
         SET quantity_reserved = GREATEST(0, quantity_reserved - $1)
         WHERE id = $2`,
        [item.quantity_pledged, item.request_item_id]
      );
    }

    const updatedRes = await client.query(
      `UPDATE donations
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [donationId]
    );

    await client.query('COMMIT');
    return updatedRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
