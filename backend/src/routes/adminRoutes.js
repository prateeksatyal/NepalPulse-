const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/pending-requests', adminController.getPendingRequests);
router.get('/evidence/:id', adminController.getEvidenceFile);
router.patch('/requests/:id/approve', adminController.approveRequest);
router.patch('/requests/:id/reject', adminController.rejectRequest);

module.exports = router;
