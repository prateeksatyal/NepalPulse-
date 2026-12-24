import express from 'express';
import * as adminController from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/pending-requests', adminController.getPendingRequests);
router.get('/evidence/:id', adminController.getEvidenceFile);
router.patch('/requests/:id/approve', adminController.approveRequest);
router.patch('/requests/:id/reject', adminController.rejectRequest);

export default router;
