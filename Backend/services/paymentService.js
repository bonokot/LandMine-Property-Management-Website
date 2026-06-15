import PaymentRepository from "../repositories/paymentRepository.js";

class PaymentService {
    static async getSellerPayments(user) {
        if (!user || user.userType !== "Seller") {
            throw new Error("Only sellers can view their payments.");
        }

        return await PaymentRepository.getSellerPaymentsByUserId(user.userId);
    }

    static async getPaymentById(paymentId, user) {
        if (!paymentId || isNaN(paymentId)) {
            throw new Error("The provided payment ID is invalid.");
        }

        if (!user || user.userType !== "Seller") {
            throw new Error("Only sellers can view payment details.");
        }

        const payment = await PaymentRepository.getPaymentById(paymentId);

        if (!payment) {
            throw new Error("Payment not found.");
        }

        if (payment.UserID !== user.userId) {
            throw new Error("You are not authorized to view this payment.");
        }

        return payment;
    }

    static async markAsPaid(paymentId, user) {
        if (!paymentId || isNaN(paymentId)) {
            throw new Error("The provided payment ID is invalid.");
        }

        if (!user || user.userType !== "Seller") {
            throw new Error("Only sellers can make listing payments.");
        }

        const payment = await PaymentRepository.getPaymentById(paymentId);

        if (!payment) {
            throw new Error("Payment not found.");
        }

        if (payment.UserID !== user.userId) {
            throw new Error("You are not authorized to make this payment.");
        }

        if (payment.PaymentStatus === "Paid") {
            throw new Error("Payment already completed.");
        }

        await PaymentRepository.updatePaymentStatus(paymentId, "Paid");

        return {
            message: "Payment has been successfully completed."
        };
    }
}

export default PaymentService;