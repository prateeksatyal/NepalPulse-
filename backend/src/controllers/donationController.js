import * as donationModel from '../models/donationModel.js';

export async function createDonation(req, res, next) {
  try {
    const requestId = Number(req.body.requestId);
    const items = req.body.items;

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return res.status(400).json({ success: false, message: 'Valid requestId is required.' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one item pledge is required.' });
    }

    const donation = await donationModel.createDonation({
      donorId: req.user.id,
      requestId,
      items
    });

    return res.status(201).json({ success: true, donation });
  } catch (err) {
    return next(err);
  }
}

export async function getMyDonations(req, res, next) {
  try {
    const donations = await donationModel.getDonationsByDonor(req.user.id);
    return res.json({ success: true, donations });
  } catch (err) {
    return next(err);
  }
}

export async function cancelDonation(req, res, next) {
  try {
    const donationId = Number(req.params.id);
    if (!Number.isInteger(donationId) || donationId <= 0) {
      return res.status(400).json({ success: false, message: 'Valid donation ID is required.' });
    }
    const donation = await donationModel.cancelDonation({ donationId, donorId: req.user.id });
    return res.json({ success: true, message: 'Donation pledge cancelled and inventory restored.', donation });
  } catch (err) {
    return next(err);
  }
}
