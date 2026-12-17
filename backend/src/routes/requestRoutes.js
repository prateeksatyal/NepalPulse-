const express = require('express');
const requestController = require('../controllers/requestController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { uploadEvidence, validateUploadedFiles } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', requestController.listRequests);
router.get('/my-requests', authenticateToken, requestController.myRequests);
router.get('/my', authenticateToken, requestController.myRequests);
router.get('/:id', requestController.getRequestDetails);
router.post('/', authenticateToken, uploadEvidence.array('evidence', 5), validateUploadedFiles, requestController.createRequest);
router.put('/:id', authenticateToken, requestController.editRequest);
router.patch('/:id/close', authenticateToken, requestController.closeRequest);

module.exports = router;
