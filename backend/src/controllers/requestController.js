import * as requestModel from '../models/requestModel.js';

export async function createRequest(req, res, next) {
  try {
    const { title, category, urgency, location, description, contactPhone } = req.body;
    let items = req.body.items;

    if (typeof items === 'string') {
      items = JSON.parse(items);
    }

    if (!title || !category || !location || !description || !contactPhone) {
      return res.status(400).json({ success: false, message: 'All request detail fields are required.' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one requested physical item is required.' });
    }

    for (const item of items) {
      if (!item.itemName || !item.quantity || Number(item.quantity) <= 0) {
        return res.status(400).json({ success: false, message: 'Each item must include a name and quantity > 0.' });
      }
    }

    const created = await requestModel.createRequestWithItemsAndEvidence({
      requesterId: req.user.id,
      title: title.trim(),
      category: category.trim(),
      urgency: urgency || 'Medium',
      location: location.trim(),
      description: description.trim(),
      contactPhone: contactPhone.trim(),
      items,
      evidenceFiles: req.files || []
    });

    return res.status(201).json({ success: true, request: created });
  } catch (err) {
    return next(err);
  }
}

export async function listRequests(req, res, next) {
  try {
    const requests = await requestModel.getApprovedRequests({
      category: req.query.category,
      location: req.query.location,
      search: req.query.search
    });
    return res.json({ success: true, requests });
  } catch (err) {
    return next(err);
  }
}

export async function getRequestDetails(req, res, next) {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(404).json({ success: false, message: 'Donation request not found.' });
    }
    const request = await requestModel.getRequestById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Donation request not found.' });
    }
    return res.json({ success: true, request });
  } catch (err) {
    return next(err);
  }
}

export async function myRequests(req, res, next) {
  try {
    const requests = await requestModel.getRequestsByUserId(req.user.id);
    return res.json({ success: true, requests });
  } catch (err) {
    return next(err);
  }
}

export async function editRequest(req, res, next) {
  try {
    const updated = await requestModel.updateRequestDetails(Number(req.params.id), req.user.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Request not found or unauthorized.' });
    }
    return res.json({ success: true, request: updated });
  } catch (err) {
    return next(err);
  }
}

export async function closeRequest(req, res, next) {
  try {
    const closed = await requestModel.closeRequestEarly(Number(req.params.id), req.user.id);
    if (!closed) {
      return res.status(404).json({ success: false, message: 'Request not found or unauthorized.' });
    }
    return res.json({ success: true, request: closed });
  } catch (err) {
    return next(err);
  }
}
