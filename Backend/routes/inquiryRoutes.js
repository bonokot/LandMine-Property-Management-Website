import express from "express";

import InquiryController from "../controllers/inquiryController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/listings/:id', authMiddleware, InquiryController.createInquiry);
router.get('/seller', authMiddleware, InquiryController.getSellerInquiries);
router.patch('/:id/status', authMiddleware, InquiryController.updateInquiryStatus);

export default router;