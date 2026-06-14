import express from 'express';
import AdminController from '../controllers/adminController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import {adminOnly} from '../middleware/adminMiddleware.js';

const router = express.Router();

router.get('/listings/pending', authMiddleware, adminOnly, AdminController.getPendingListings);
router.patch('/listings/:id/approve', authMiddleware, adminOnly, AdminController.approveListing);
router.patch('/listings/:id/reject', authMiddleware, adminOnly, AdminController.rejectListing);
router.get('/listings/:id/review', authMiddleware, adminOnly, AdminController.getListingReviewDetails);

export default router;