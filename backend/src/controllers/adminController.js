const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const { logAction } = require('../utils/auditLogger');
const { uploadDir } = require('../middleware/uploadMiddleware');

async function getPendingRequests(req, res, next) {
  try {
    const reqRes = await query(
      `SELECT dr.*, u.full_name AS requester_name, u.email AS requester_email
       FROM donation_requests dr
       JOIN users u ON u.id = dr.requester_id
       WHERE dr.status = 'pending'
       ORDER BY dr.created_at ASC`
    );

    const requests = [];
    for (const row of reqRes.rows) {
      const itemsRes = await query(`SELECT * FROM request_items WHERE request_id = $1 ORDER BY id`, [row.id]);
      const evRes = await query(`SELECT id, file_name, file_path, mime_type, uploaded_at FROM request_evidence WHERE request_id = $1`, [row.id]);
      requests.push({ ...row, items: itemsRes.rows, evidence: evRes.rows });
    }

    return res.json({ success: true, requests });
  } catch (err) {
    return next(err);
  }
}

async function approveRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const result = await query(
      `UPDATE donation_requests
       SET status = 'approved', rejection_reason = NULL, updated_at = NOW()
       WHERE id = $1 AND status = 'pending'
       RETURNING *`,
      [requestId]
    );

    const updated = result.rows[0];
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Pending request not found.' });
    }

    await logAction({
      adminId: req.user.id,
      action: 'APPROVE_REQUEST',
      targetType: 'donation_request',
      targetId: requestId,
      details: { title: updated.title }
    });

    return res.json({ success: true, message: 'Request approved and published.', request: updated });
  } catch (err) {
    return next(err);
  }
}

async function rejectRequest(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    const { rejection_reason: rejectionReason } = req.body;

    if (!rejectionReason || !rejectionReason.trim()) {
      return res.status(400).json({ success: false, message: 'rejection_reason is required when rejecting a request.' });
    }

    const result = await query(
      `UPDATE donation_requests
       SET status = 'rejected', rejection_reason = $1, updated_at = NOW()
       WHERE id = $2 AND status = 'pending'
       RETURNING *`,
      [rejectionReason.trim(), requestId]
    );

    const updated = result.rows[0];
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Pending request not found.' });
    }

    await logAction({
      adminId: req.user.id,
      action: 'REJECT_REQUEST',
      targetType: 'donation_request',
      targetId: requestId,
      details: { title: updated.title, rejection_reason: rejectionReason.trim() }
    });

    return res.json({ success: true, message: 'Request rejected.', request: updated });
  } catch (err) {
    return next(err);
  }
}

async function getEvidenceFile(req, res, next) {
  try {
    const evidenceId = Number(req.params.id);
    if (!Number.isInteger(evidenceId) || evidenceId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid evidence ID.' });
    }

    const result = await query(
      `SELECT id, file_name, file_path, mime_type FROM request_evidence WHERE id = $1`,
      [evidenceId]
    );
    const evidence = result.rows[0];
    if (!evidence) {
      return res.status(404).json({ success: false, message: 'Evidence file not found.' });
    }

    const resolvedUploadRoot = path.resolve(uploadDir);
    const resolvedFilePath = path.resolve(evidence.file_path);
    const relative = path.relative(resolvedUploadRoot, resolvedFilePath);
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
      return res.status(403).json({ success: false, message: 'Access denied: invalid file path.' });
    }

    if (!fs.existsSync(resolvedFilePath)) {
      return res.status(404).json({ success: false, message: 'Evidence file missing from storage.' });
    }

    return res.sendFile(resolvedFilePath);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getPendingRequests, approveRequest, rejectRequest, getEvidenceFile };
