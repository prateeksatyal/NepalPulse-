import express from 'express';
import * as requestController from '../controllers/requestController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { uploadEvidence, validateUploadedFiles } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', requestController.listRequests);
router.get('/my-requests', authenticateToken, requestController.myRequests);
router.get('/my', authenticateToken, requestController.myRequests);
router.get('/:id', requestController.getRequestDetails);
router.post('/', authenticateToken, uploadEvidence.array('evidence', 5), validateUploadedFiles, requestController.createRequest);
router.put('/:id', authenticateToken, requestController.editRequest);
router.patch('/:id/close', authenticateToken, requestController.closeRequest);

export default router;
