import PaymentService from "../services/paymentService.js";

export default class PaymentController {
    static async getSellerPayments(req, res) {
        try {
            const payments = await PaymentService.getSellerPayments(req.user);

            res.json(payments);
        } catch (err) {
            res.status(403).json({
                error: err.message
            });
        }
    }

    static async getPaymentById(req, res) {
        try {
            const payment = await PaymentService.getPaymentById(
                Number(req.params.id),
                req.user
            );

            res.json(payment);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }

    static async markAsPaid(req, res) {
        try {
            const result = await PaymentService.markAsPaid(
                Number(req.params.id),
                req.user
            );

            res.json(result);
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }
}