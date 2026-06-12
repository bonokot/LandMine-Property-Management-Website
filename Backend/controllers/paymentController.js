import PaymentService from '../services/paymentService.js';

export default class PaymentController {

    static async markAsPaid(req, res) {
        try {
            const paymentId = Number(req.params.id);

            await PaymentService.markAsPaid(
                paymentId,
                req.user
            );

            res.json({
                message: 'Payment has been successfully completed.'
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    }
}