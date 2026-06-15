import express from "express";
import PaymentController from "../controllers/paymentController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get('/seller', authMiddleware, PaymentController.getSellerPayments);
router.get( '/:id', authMiddleware, PaymentController.getPaymentById);
router.patch( '/:id/pay', authMiddleware, PaymentController.markAsPaid);

export default router;