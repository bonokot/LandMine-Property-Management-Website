import PaymentRepository from '../repositories/paymentRepository.js';

class PaymentService {

    static async markAsPaid(paymentId, user) {
        if (!paymentId || isNaN(paymentId)) {
            throw new Error('The provided payment ID is invalid.');
        }

        //Fetch the payment from the database
        const payment = await PaymentRepository.getPaymentById(paymentId);

        if (!payment) {
            throw new Error('Payment not found.');
        }

        //validate owner
        if (payment.UserID !== user.userId) {
            throw new Error('You are not authorized to make this payment.');
        }

        //prevent duplicate payments
        if (payment.PaymentStatus === 'Paid') {
            throw new Error(
                'Payment already completed.'
            );
        }

        //update payemnt status
        await PaymentRepository.updatePaymentStatus(paymentId, 'Paid');
    }
}

export default PaymentService;