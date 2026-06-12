import express from 'express';
import PaymentController from '../controllers/paymentController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.patch('/:id/pay', authMiddleware, PaymentController.markAsPaid);

export default router;