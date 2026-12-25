import express from 'express';
import * as donationController from '../controllers/donationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', donationController.createDonation);
router.get('/my-donations', donationController.getMyDonations);
router.patch('/:id/cancel', donationController.cancelDonation);

export default router;
